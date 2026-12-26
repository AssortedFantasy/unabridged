// From the quarterdeck, a caisson barge and the wrecks your own guns made.
// :sounder, :dredge, :pen are public. :pen opens Pigeon's return passage
// under the desert. A caisson crossing changes the sea turn only on landing.
import {place,walk,afloat,cheer,collect,dayAtSea,escortName,fleet,market,pay,ready,repair,seaWarning,ship,start,t} from './sea.mjs'
import {advance,bags,begin,current,histories,holds,prediction,spec,stroke,sunk,water} from './bladders.mjs'

const publicShips=['ringer','horse','lemon','ransom']
const complete=(a)=>a.k===spec(a.key).locks.length
const active=(f)=>Object.keys(f.foundered).filter(k=>f.foundered[k])
const live=(c)=>c.done('monsoon:pen')||c.done('monsoon:three')||c.done('monsoon:keep')
const historical=(key)=>Object.hasOwn(histories,key)
const salvageable=(f,key)=>!historical(key)||!f.lifted[key]
const line=key=>spec(key).locks.map(v=>v.split('').join('/')).join(' → ')
const latchName=(a)=>complete(a)?'All latches open.':'Next latch '+spec(a.key).locks[a.k].split('').join(' / ')+'.'

function launch(c,key){
  const f=c.f
  const a=begin(key,afloat(f,'nurse')?2:0,afloat(f,'wall')?1:0)
  if(key==='slaver'&&f.timebook===1)a.book='sealed'
  f.caisson=a
  c.move('tideLift')
  c.log(spec(key).detail+'\n\nThe order is bow, keel, stern. A bag keeps blowing, holding or flooding until you change it. '+latchName(a)+' Get all three to zero.')
}
function right(c){
  const f=c.f,a=f.caisson,key=a.key,v=spec(key)
  const first=salvageable(f,key)
  f.caisson=null;c.move('tideDredge')
  c.log(first?v.ashore:'The marked section comes up through the old trail of bubbles. Petty counts the unbroken seals.')
  if(first){
    collect(c,v.gross);c.xp('craft',2)
    if(a.book==='open'){
      f.timebook=2
      c.log('The divers tip a sheaf of tin sheets onto the deck. Against each thumbprint, tidy rows of little holes. The sun shining through one woman’s years at the boilers makes a whole sky of stars on the sail. Bring the timebook to the fifty roofs at Scald.')
    }else if(a.book)c.log('The timebook is still sealed. Try another prison transport. The catch opens at 2 / 2 / 2.')
    if(key==='ringer'){
      c.give('tideSounder');c.mark('sounder','Raised the bell boat from the Knife Tide')
      c.log('The bell keeper lends you his ship’s sounding pipe. In the caverns of the Blue Sink it can throw your voice through a wall.')
    }
    if(key==='lemon'){
      f.rescued+=2;cheer(f,2)
      c.log('Your boats bring the quarantine hands in from an island the width of a dinner table. They know Grandmother Ash. Two rescues and two spirit.')
    }
    if(!historical(key))delete f.foundered[key]
    else f.lifted[key]=true
  }
  if(complete(a)&&(!historical(key)||!f.latched[key])){
    c.log(v.bonus)
    c.xp('lore',2)
    if(historical(key)){
      f.latched[key]=true
      if(key==='pen'){
        c.mark('pen','Brought the Pigeon House through the salt')
        c.log('Show the cast to Pigeon at the Blue Sink. There is a door in C2 under the salt.')
      }else{
        ship(f,key)
        c.log(v.name+' is yours. '+(afloat(f,key)?'She takes a place in line.':'Call her out of reserve in the mess.'))
        if(publicShips.every(k=>f.latched[k])){
          c.mark('dredge','Recovered the four lost escorts intact')
          c.give('tideVest')
          c.log('The divers unpick the vest of their oldest member and turn it inside out for you. The shoulders are rubbed shiny with years of work under water.')
        }
      }
    }else{
      const type=sunk[key][1]
      if(f.keels.includes(type)){
        pay(f,3);repair(f,4);c.log('Already in the fleet. Spare planking repairs four hull. Three marks in spare fittings.')
      }else{
        ship(f,type);c.log('You have a new escort. '+escortName(type)+(afloat(f,type)?' in line.':' in reserve.'))
      }
    }
  }else if(!complete(a)){
    c.log(historical(key)?'A sealed part of the wreck has broken away. Go down again for the latches. No further shares or sea turn.':'The old keel goes back down. You will need a new bearing after a fight.')
  }
  if(first)dayAtSea(c)
}
function abandon(c,reason){
  c.f.caisson=null;c.move('tideDredge')
  c.log(reason+' The men in the bell go down a second time to mark the wreck with a floating cask. You can try again. No sea turn.')
}
function signals(c,add){
  const f=c.f,a=f.caisson
  for(const [id,allowed,label,hint] of [
    ['ram',afloat(f,'ram'),'Anchor with Little Aunt','Cancel the current for this beat.'],
    ['pot',afloat(f,'pot'),'Fire a depth charge','Sun Dog lifts every hold one extra step this beat.'],
    ['fox',afloat(f,'fox'),'Slip a line to Cutpurse','Lock all three bags before this order.'],
    ['whip',afloat(f,'whip'),'Pin a chain with Widow Seven','Repair two rivets.'],
    ['pink',c.done('monsoon:pod')||c.state.bag.monsoonPith,'Call the river family','Give one extra bag order before the next beat.'],
    ['turn',c.done('monsoon:twins')&&water(a)!=='.','Turn the current with Salt','Reverse the current this beat.'],
    ['tube',f.lifted.ringer&&c.rank('craft')>=4,'Repack the diving bell','Find two more beats of air.']
  ]){
    if(!allowed||a.spent.includes(id)||a.aid)continue
    market(c,add,'haul'+id,label,()=>{
      if(id==='fox')a.air=[1,1,1]
      if(id==='whip')a.wear+=2
      if(id==='tube')a.left+=2
      if(id==='pink')a.cast=true
      a.aid=id;c.log('The signal goes down the line. '+hint)
    },{group:'One signal per beat',hint:hint+' Once per lift.'})
  }
}
function handle(c,add){
  const f=c.f,a=f.caisson
  const turn=(id,label,i,val=1)=>{
    const result=stroke(a,i,val)
    const book=a.book==='sealed'&&result.next.join('')==='222'
    const report=prediction(result)+(book?' · timebook opens':'')
    const extra=a.cast&&i!==-1
    add(id,label+(extra?' · free':' · '+result.next.join('/')),{group:extra?'River family':i===-1?'All three':holds[i][0].toUpperCase()+holds[i].slice(1),
      hours:extra?0:1,hint:extra?'Set without moving. Your next order moves normally.':report+'.'},()=>{
      if(extra){
        a.cast=false;a.air[i]=val
        c.log('A dolphin presses the catch with her jaw. '+holds[i]+' set to '+bags[val]+'. Give the next order.')
        return
      }
      advance(a,result)
      if(book)a.book='open'
      c.log(report+(result.lock?' A deep knock travels up the chain.':'.'))
      if(result.fail)return abandon(c,a.wear<=0?'The iron straps break like stalks of straw.':'A last desperate tug at the hose. No air left in the bell.')
      if(result.win)right(c)
    })
  }
  for(let i=0;i<3;i++)for(const [v,name] of ['Flood','Lock','Blow'].entries())if(v!==a.air[i])turn('heave'+(i*3+v),name+' '+holds[i],i,v)
  turn('coastLift','Keep settings',-1)
  signals(c,add)
  market(c,add,'plumb','Read the depth rules',()=>c.log('Change one bag or keep all settings. Every bag moves every beat. Blow rises one, lock holds, flood sinks one. The current adds one move on the marked bag. Depth stops at 0 and 9. More than two between the shallowest and deepest costs a rivet per extra step, every beat. Reach 0 / 0 / 0 before air or rivets run out.\n\nPass through these depths exactly in order for the whole ship · '+line(a.key)+'. No need to hold them.'),{group:'At the winch'})
  market(c,add,'cutLift','Cut the lines',()=>abandon(c,'You show the red pennant.'),{group:'At the winch',hint:'Return without losing the bearing or a sea turn.'})
}
function chart(c,add){
  const f=c.f
  const job=key=>{
    const v=spec(key)
    const cash=salvageable(f,key)
    if(f.latched[key])return
    add('lift'+key,(cash?'Raise ':'Recover the latches of ')+v.name,{
      group:historical(key)?'Wreck chart':'Your guns',disabled:cash?ready(f):'',
      hint:(cash?v.gross+' marks before shares and one sea turn on landing. ':'No pay or sea turn. ')+
        (historical(key)?key==='pen'?'Open a passage for Pigeon. ':'Earn her as an escort. ':'Recover '+escortName(sunk[key][1])+'. ')+'Latches '+line(key)+'.'+
        (key==='slaver'&&f.timebook===1?' Scald timebook at 2/2/2.':'')
    },()=>launch(c,key))
  }
  job('ringer')
  if(f.lifted.ringer){
    job('horse');job('lemon')
    if(f.lifted.lemon||f.lifted.horse)job('ransom')
    if(live(c))job('pen')
  }
  for(const id of active(f))job(id)
  market(c,add,'farLift','Ask how the fleet can help',()=>c.log('Sister Vine brings two more beats of air. Stair of Heaven adds a rivet. Once per lift Little Aunt can still the current, Cutpurse lock all three bags, Sun Dog lift all three, Widow Seven mend two rivets. Bring the ships into line first.\n\nAfter Little Sunday, Craft 4 finds two more beats in the bell. Friends of the river dolphins under Ibis Gate can ask them to set a bag for free.'),{group:'Caisson barge'})
  walk(c,add,'offBarge','Return to the quarterdeck','tideDeck','You step across the swinging gap between the rails.')
}
function support(c,add){
  const f=c.f,s=f.sortie
  if(!s)return
  if(c.at==='tideFight'){
    const offer=(id,label,hint,key,run,disabled='')=>{
      if(!afloat(f,key)||s['cast'+key])return
      market(c,add,id,label,()=>{
        s['cast'+key]=true
        run()
      },{group:'Recovered escorts',hint:hint+' Once per fight, no order.',disabled})
    }
    offer('divingBell','Ring the diving bell','Spoil the current enemy order.','ringer',()=>{
      s.blind=true;c.log('A violent hammering comes through the hull below the water. The enemy turn out with buckets.')
    },s.blind?'Enemy already blinded':'')
    offer('roundabout','Send the painted horses','Remove two enemy hands and close one range.','horse',()=>{
      s.hands=Math.max(0,s.hands-2);s.r=Math.max(0,s.r-1)
      c.log('The mate of the watch puts out a boat to rescue the horses. When he finds out they’re made of wood he tries to row home.')
    })
    offer('moorFast','Draw in the palace chain','Pay 2 hull to go alongside.','ransom',()=>{
      f.hull-=2;s.r=0;c.log('Stone bites oak. For a moment you can step between the ships on a length of tight chain.')
    },s.r===0?'Already alongside':f.hull<=2?'Need at least three hull':'')
    offer('moorSlip','Drop the palace chain','Pay 1 spirit to open to horizon.','ransom',()=>{
      f.spirit--;s.r=3;c.log('The rush of falling iron takes you to the very edge of the visible world.')
    },s.r===3?'Already at the horizon':f.spirit<2?'Need two spirit':'')
  }
  if(c.at==='tidePrize'&&s.sunk&&!s.fort&&afloat(f,'lemon')&&!s.castlemon)market(c,add,'lemonBoats','Put out the quarantine boats',()=>{
    s.castlemon=true;f.rescued++;cheer(f,1)
    c.log('The yellow boats sweep up the last stragglers. The prize boats can now bring in the whole share. One rescue and one spirit.')
  },{group:'Recovered escorts',hint:'Count one rescue. Recover one spirit. Secure the whole salvage share without pursuit.'})
}
function scene(c){
  const f=c.f
  if(c.at==='tideDredge'){
    const ready=publicShips.filter(k=>f.latched[k]).map(escortName)
    return fleet(f)+' '+seaWarning(f)+'\n\n'+(ready.length?'Raised intact · '+ready.join(', ')+'. ':'')+'Merchant, mail, prison and hunting ships sunk by your guns appear on the chart. One bearing per class.'
  }
  if(c.at!=='tideLift'||!f.caisson)return
  const a=f.caisson
  const wind=water(a)
  const now=a.aid==='ram'?'.':a.aid==='turn'?(wind===wind.toLowerCase()?wind.toUpperCase():wind.toLowerCase()):wind
  return spec(a.key).name+' · '+a.left+' beats left · '+a.wear+' rivets.\n\n'+holds.map((h,i)=>h+' '+a.depth[i]+' ('+bags[a.air[i]]+')').join(' · ')+
    '\n\nCurrent now → '+[now,water(a,1),water(a,2)].map(current).join(' → ')+'. '+(a.aid==='pot'?'Sun Dog lifts all three this beat. ':'')+latchName(a)+
    '\n\nEvery bag moves. Blow rises one, lock holds, flood sinks one. Keep depths within two. Surface at 0 / 0 / 0.'+
    (a.book==='sealed'?' Timebook · pass through 2 / 2 / 2 before surfacing. Independent of the latch.':a.book==='open'?' Timebook aboard. Surface to keep it.':'')+
    (a.cast?' Set a bag for free before you move.':'')
}
const lift=(key,code)=>['tide:lift'+key,...[...code].map(ch=>ch==='.'?'tide:coastLift':'tide:heave'+ch)]
const first=[start,t('barge'),lift('ringer','258...')]
const horse=[first,lift('horse','..8.5..')]
const transport=[start,t('cruise slaver gun load gun rescue back barge')]
export default {
  places:{
    tideDredge:place('The caisson barge','Three diving bells hang over a well in the deck. A little old woman weighing out rivets presses a finger to her lips. The diver under her feet is asleep.'),
    tideLift:place('Over the wreck','A black cable for each of three canvas air bags. Petty bends her ear to the tube from the diving bell.')
  },
  items:{
    tideSounder:{name:'Ship’s sounding pipe',tags:'brass metal tool',slot:'tool',traits:{sight:1,sail:1},value:9,desc:'Carries the voice through water and stone. Bring to the Blue Sink beyond Ibis Gate.'},
    tideVest:{name:'Diver’s lead vest',tags:'lead metal garment',slot:'body',traits:{guard:2,rain:2,vigor:4},value:24,desc:'The smell of the bottom of the sea comes through the stitching after rain.'}
  },
  init:()=>({caisson:null,lifted:{},latched:{},foundered:{},timebook:0}),
  scene,
  tests:[
    {name:'the lost squadron',steps:[horse,lift('lemon','154582.....'),lift('ransom','18.2.568....')],check:c=>c.has('tideVest')&&c.f.watch===4&&c.f.keels.includes('lemon')},
    {name:'double signalling from the bell boat and fair',steps:[horse,t('offBarge cruise dispatch divingBell roundabout in board parole')],check:c=>c.f.wins===1&&c.f.papers===1},
    {name:'cut free, raise the hull, return for the latch',steps:[start,t('barge'),lift('ringer','2...'),lift('ringer','852...'),lift('ringer','258...')],check:c=>c.f.watch===1&&c.f.latched.ringer&&c.count('tideSounder')===1},
    {name:'raise the Undertaking after sinking her',steps:[transport,lift('slaver','852.....')],check:c=>c.f.timebook===1&&c.f.keels.includes('nurse')&&c.f.watch===2&&!c.f.foundered.slaver},
    {name:'surface with the timebook and the escort',steps:[transport,lift('slaver','852..012'),t('offBarge map port2 streets history2 timebook harbour accept')],check:c=>c.f.keels.includes('nurse')&&c.f.gov[2]?.kind==='elected'&&c.done('tide:timebook')},
    {name:'save a book instead of a keel after settling with the cook',steps:[transport,t('offBarge map port2 streets history2 pressure settle harbour chart deck barge'),lift('slaver','85..2...'),t('offBarge map port2 streets timebook stew')],check:c=>!c.f.keels.includes('nurse')&&c.f.local[2]==='settle'&&c.f.timebook===3&&c.f.chest===10&&c.f.favors.length===1},
    {name:'demand the book as ransom after boarding',steps:[start,t('cruise slaver chain brace in chain board parole back map port2 streets history2 strike timebook')],check:c=>c.f.local[2]==='strike'&&c.f.favors.length===4&&c.f.heat===0&&c.f.timebook===3},
    {name:'rescue boats without loss of half prize',steps:[first,lift('lemon','154582.....'),t('offBarge cruise slaver gun load gun lemonBoats salvage')],check:c=>c.f.rescued===3&&c.f.watch===3}
  ],
  actions(c,add){
    if(c.at==='tideDeck')walk(c,add,'barge','Raise wrecks on the caisson barge','tideDredge','“Best place to look for a new ship,” says Petty, “somewhere there used to be a ship.”')
    if(c.at==='tideLift'&&c.f.caisson)handle(c,add)
    if(c.at==='tideDredge')chart(c,add)
    if(c.at==='tideFight'||c.at==='tidePrize')support(c,add)
  }
}
