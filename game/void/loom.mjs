import {place,mod} from './flight.mjs'
import {start,v} from './routes.mjs'

// One local winter per scale division. A brass race lasts nine outside
// hours at most. The safety escapement catches on unison or an overrun.
// Predict from timestamps. No tick work on unrelated turns.
const kin=['Ada','Bell','Cor']
const floors=['Treadle','Shuttle','Hem']
const rates=[4,2,1]
const max=24
const shift=f=>f.running!=null
function read(f,t) {
  let ages=f.winters.slice(),n=0
  while(true){
    if(Math.max(...ages)>max)return {ages,n,state:'over'}
    if(new Set(ages).size===1)return {ages,n,state:'met'}
    if(!shift(f)||n>=t-f.running)return {ages,n,state:'live'}
    ages=ages.map((x,i)=>x+rates[f.position[i]])
    n++
  }
}
function store(f,t){
  const {ages,state}=read(f,t)
  f.winters=ages;f.running=null
  return state
}
function ratesLine(f,ages) {
  return kin.map((name,i)=>name+' '+ages[i]+' ('+floors[f.position[i]]+' +'+rates[f.position[i]]+')').join(' · ')
}
const hint = 'Get all three to the same winter, at most 24. Swap two workers while paused. The bell stops the clock automatically at unison. Overruns can be rewound.'
function report(c){
  const f=c.f,r=read(f,c.hour)
  const mood=r.state==='over'?'Overrun. The clock has locked.':r.state==='met'?'Unison. Pull the release.':shift(f)?'Running, even if you leave.':'Paused.'
  return ratesLine(f,r.ages)+'\n\n'+mood+' '+hint
}
const archives=[
  ['The early shift','The Treadle girls count their years in stitches. Four stitches to the hour. When they run away to sea they go by way of the Hem, or their mothers would die in the time they were putting their boots on.'],
  ['The long lunch','One holiday every hundred years. Six whole days, enough for a wedding, a honeymoon and the birth of their children, if the newlyweds remember to get off at the right stop.'],
  ['The deputy','Our last buyer wore armour, they say. Took the whole issue for the year and wrote a note against a property on the moon. What could a person want with seven years all at once?'],
  ['The account','“One world, undelivered. Seven years to be purchased for said world to find its feet. Please do not collect at the inn until the roads are quiet.” Signed by a person who has drawn a little bird where you would expect a name.']
]
const endings={
  union:['Turn the wheel over to the workers','Cancel the knight’s debt. The ring earns an hour pearl every 24h, up to three.','The three take hold of the wheel. All round the ring the green lights go out. For the first time since it was built you can hear the patter of little stones striking the roof. It is raining diamonds.'],
  break:['Cut the driving belt','Give the time back now. Take four hour pearls and a diamond. No future output.','The wheel goes round two more times. On the third turn it falls off its spindle and goes sailing out over the clouds of Loom. Millions of years of unpaid leave descend on the town like snow. A very old man standing beside you finds himself holding the hand of the girl he came here with.'],
  own:['Call in the lease','Keep the factory. Draw 5 coins per shift of 12h, up to 30. The workers lose their seats.','Ada gets out a little tin cashbox. “I believe this belongs to you.” In the depths of the box a toy house rocks at anchor in a black sea. She has to tug twice to get her hand away from yours.']
}
function stock(c){
  const f=c.f
  const union=f.loom==='union',unit=union?24:12
  const amount=Math.min(union?3:6,Math.floor((c.hour-f.paid)/unit))
  return {amount,unit,union}
}
function wages(c,add) {
  const f=c.f
  if(!['union','own'].includes(f.loom))return
  const {amount,unit,union}=stock(c)
  add('wages',union?'Collect '+amount+' hour pearls':'Draw '+5*amount+' coins',{group:'Loom',hours:0,disabled:!amount?'Next payment in '+(unit-mod(c.hour-f.paid,unit))+'h':''},()=>{
    f.paid=c.hour-mod(c.hour-f.paid,unit)
    if(union)c.give('voidPearl',amount)
    else c.give('coin',5*amount)
    c.log(union?'The envelope wears a little frost along the edge. There is a note inside. “Ada’s had a baby! We’re taking turns to be the godmother.”':'Your cashbox ticks once for every coin that falls out. In the silence afterwards you can hear the faint, dry shuffle of an adding machine.')
  })
}
export default {
  init:()=>({winters:[0,6,12],position:[0,2,1],running:null}),
  places:{
    voidSpoke:place('Loom • The flying bobbin','A city strung along a narrow ring of ice. A mile below the viaduct an orange storm wide enough to drown a kingdom blinks its enormous eye. Up here it is always snowing a little. Most of the pedestrians are carrying their own birthday cakes.','voidRace','voidLunch','voidUnion'),
    voidLunch:place('The long lunch','A belt of warm water encircles a counter. Soup, cut flowers and small mechanical orchestras go by on plates. There are hourglasses in the salt cellars. At the far end the cook is trying to light the bottom of a pan by striking a match in the middle of last week.'),
    voidRace:place('Race of the three winters','A rattling cage runs on three tracks round the face of a clock. Three people work inside, identical down to the broken front tooth. There is a wheel outside the cage with three handprints on it. Beneath it, a notice. ALL HANDS MUST BE THE SAME SIZE.'),
    voidUnion:place('The birthday hall','The union keeps a room for every age. You enter through a door broad enough for a pram. At the far end you must turn sideways to fit between two columns of ledger books. In the middle of the floor is a flat brass wheel.')
  },
  scene(c){
    const f=c.f
    if(c.at==='voidRace'&&!f.unison)return report(c)
    if(c.at==='voidSpoke')return {
      union:'The clocks on the viaduct run in fits and starts. The drivers are taking their tea breaks.',
      break:'The viaduct has stopped vibrating. Children are using it to draw hopscotch courts a mile long.',
      own:'The clock hands carry your initials now. Nobody will sell you a cake.'
    }[f.loom] || (shift(f)?report(c):'At the union hall they are waiting for three signatures.')
    if(c.at==='voidUnion'&&f.unison&&!f.loom)return 'Ada, Bell and Cor have put their hands on the wheel. They are waiting for your vote.'
  },
  actions(c,add) {
    const f=c.f
    if(c.at==='voidPort'||c.at==='voidUnion')wages(c,add)
    if(c.at==='voidLunch') {
      if(f.loom!=='own') add('cake','Celebrate a passing birthday',{hours:2,cost:{coin:1}},()=>{
        c.heal(8);c.give('bread')
        c.log('The plates go past so slowly you can take a slice off every cake without getting up. The chap next to you is celebrating nine. By the time you cut the last one he has started shaving.')
      })
      if(f.loom!=='break')add('wash','Work a very short year',{hours:4,hint:'Earn an hour pearl. Running clocks advance four hours.'},()=>{
        c.give('voidPearl'); c.xp('craft')
        c.log('You report to the sink and wash the dishes from a single wedding. The last of them is passed to you by a grandson of the happy couple. A hard little bead of time forms in the palm of your hand.')
      })
      if(c.has('voidPearl'))add('pour','Melt a pearl in the tea',{hours:0,cost:{voidPearl:1},hint:'Heal fully without advancing any clocks.'},()=>{
        c.heal(c.maxHp)
        c.log('Inside one sip of tea you have a long bath, a nap and a leisurely discussion with yourself about what to have for supper.')
      })
    }
    if(c.at==='voidRace'&&!f.unison){
      const now=read(f,c.hour)
      const moving=shift(f)
      add('triplets','Hear the three of them out',{hours:0},()=>{
        c.log('Ada is the youngest. “Triplets,” she says. “We were born the same minute. Same tooth, same cough, same handwriting. Got a job working the birthday clock.”\n\nBell says the clock is a lock. They made them work at three different speeds so they could never get their hands on the wheel again. Cor points out the brass catches. “You can put us back at the beginning as often as you like. You can’t put us anywhere in between.”')
      })
      if(now.state==='live'){
        if(!moving) {
          for(let i=0;i<3;i++){
            const j=(i+1)%3
            add('swap'+i,'Swap '+kin[i]+' and '+kin[j],{hours:0,group:'Shift assignments',hint:kin[i]+' to +'+rates[f.position[j]]+', '+kin[j]+' to +'+rates[f.position[i]]},()=>{
              const p=f.position
              ;[p[i],p[j]]=[p[j],p[i]]
              c.log('Two figures cross on the turnstile. '+ratesLine(f,f.winters))
            })
          }
          add('start','Let the clock run',{hours:0,hint:'Advance with normal actions, including travel.'},()=>{
            f.running=c.hour; c.log('You draw out a bright little pin. The cage begins to turn.')
          })
        }
        if(moving)add('stop','Stop the clock',{hours:0},()=>{
          store(f,c.hour); c.log('The catch drops into place. Cloud after cloud of paper birthdays drifts down on the viaduct.')
        })
        for(const d of [1,3,6]){
          const r=read({...f,winters:now.ages,running:c.hour},c.hour+d)
          add('turn'+d,'Run '+d+'h and brake',{group:'Clock',hours:d,hint:'Ends at '+r.ages.join(', ')+'.'+(r.state==='over'?' Overrun.':'')},()=>{
            f.winters=r.ages;f.running=null
            c.log('You feel the years clicking past beneath your palm. '+ratesLine(f,r.ages))
          })
        }
      }
      if(now.state==='met')add('unison','Release the three hands',{},()=>{
        store(f,c.hour);f.unison=true;c.give('voidPearl',2);c.xp('craft',3)
        c.mark('unison','Gave three mill hands a common birthday')
        c.log('The hands fit. The little cage comes to rest. Each of the three looks at the other two and for a minute they have trouble telling which they are. Then Ada gives a hiccup. “Well,” says Bell. “That one’s Ada.” They rush off to the birthday hall, dropping a couple of hours in the snow.')
      })
      else add('resetClock','Rewind to hiring day',{hours:0},()=>{
        f.winters=[0,6,12];f.position=[0,2,1];f.running=null
        c.log('You draw the brass catches back. Three coats of different sizes fly back onto their pegs. A broken tooth briefly mends itself and breaks again.')
      })
    }
    if(c.at==='voidUnion'){
      for(const [i,[title,entry]] of archives.entries())add('book'+i,title,{hours:0,group:'The ledger'},()=>{
        c.log(entry+(i===3?'\n\nIn the margin the last part of a recipe for a world. PAY OUT ONE HOUR AND WAIT FOR A KNOCK. In a different hand, “Or wait a little longer.”':''))
        if(i===3)f.debt=true
      })
      if(f.unison&&!f.loom)for(const [id,[label,hint,msg]] of Object.entries(endings))add(id,label,{hint},()=>{
        f.loom=id; f.paid=c.hour+1
        if(id==='break'){c.give('voidPearl',4);c.give('gem')}
        c.log(msg);c.mark('loom','Turned the wheel of birthdays');c.xp('heart',2)
      })
      if(!f.unison)add('clockHelp','Inspect the lock',{hours:0},()=>{
        c.log('A pencilled calculation. In six hours they will have sixty winters between them. Try for twenty each. Give the youngest four hours on the fastest turn and two on the middle. Give the oldest two hours on the middle, then four on the slowest. Swap every two hours.')
      })
    }
  },
  tests:[
    ...Object.keys(endings).map(id=>({
      name:'birthday '+id,steps:[start('Loom'),v('go:voidUnion clockHelp book0 book1 book2 book3 go:voidSpoke go:voidRace triplets start rest resetClock turn1 turn1 swap1 turn1 turn1 swap0 turn1 start wait unison go:voidSpoke go:voidUnion '+id),...(id==='break'?[]:v('rest rest rest wages'))],check:c=>c.f.loom===id&&c.has('voidPearl')
    })),
    {name:'four years at the sink',steps:[start('Loom'),v('go:voidRace start go:voidSpoke go:voidLunch wash pour cake go:voidSpoke go:voidRace resetClock swap2 turn3 turn6 resetClock turn1 start wait stop')],check:c=>c.f.winters[0]===8&&c.f.running===null}
  ]
}
