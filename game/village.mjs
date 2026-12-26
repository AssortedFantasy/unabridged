// Brackenford Green → villageEnd. No simulation until village:book.
// village:birth, :wedding, :hurd, :loss, :ada, :burial, :career. Day one
// is the day a player opts in, then each world midnight advances the book.
// :cottage :married :parent :grown :widowed cover the player’s family.
// :speaker = two motions. Projects and stories use local result names
// in office / stories. :housebeer and :cooper supply the Firkin.
import {lane,life,alive,menu,act,open,weatherNow,person,age} from './village/common.mjs'
import {tick} from './village/sim.mjs'
import {street,houseCalls,register,doorstep,doorActions} from './village/calls.mjs'
import {account,pages,calendar,timeActions} from './village/book.mjs'
import {officeScene,office,coopScene,cooperative,workItems,offices} from './village/office.mjs'
import {homeScene,homeActions,familyItems,domestic,returnedKey} from './village/home.mjs'
import {storyScene,storyActions,storyItems} from './village/stories.mjs'
import {bio,entryScene,entryActions,entrance} from './village/identity.mjs'
import {planning,dueSoon,travel,letterRoad} from './village/diary.mjs'
import {intimate,smallThings} from './village/intimate.mjs'
import {tests} from './village/tests.mjs'
import {mileState,mileItems,mileScene,mileActions} from './village/mile.mjs'
import {coaches,coachItems,coachScene,coachActions,coachReturn} from './village/coach.mjs'
const choose=act('Malt End')
const views={
  mile:['Walk the last mile','Find a place for the passengers from a lost coach.',mileScene,mileActions],
  coach:[null,'',coachScene,coachActions],
  entry:['Make your own entry','Choose whether to tell your story. Demonstrate a trade, give or receive credit.',entryScene,entryActions],
  street:['Call on a house','Follow a neighbour, earn trust or mend a roof.',street,houseCalls],
  register:['Find a neighbour','Call on someone by name.',()=> 'The hours beside each trade are working hours. People can be found at home, at work and about the lane. A sleepy neighbour can wait until morning.',register],
  office:['Sit with the ratepayers','Make policy, fund repairs and build public works.',officeScene,office],
  coop:['Visit the cooperative','Recruit workers, order goods or make equipment.',coopScene,cooperative],
  home:['Visit Long Cottage','Keep a home, court a neighbour and raise children.',homeScene,homeActions],
  stories:['Open the clerk’s box','Ada’s last request, a strike, a flood and other family affairs.',storyScene,storyActions],
  book:['Read the family book','See births, weddings and deaths, keep a wake or claim a bequest.',account,pages],
  time:['Spend time here','Check what’s coming and let days or years pass everywhere.',calendar,timeActions],
  door:[null,'',doorstep,doorActions]
}
function scene(c){
  if(c.at!==lane)return
  const f=c.f
  if(!f.day)return entrance(c)+'\n\nAda Soot holds the rate book out to you. Take it to start keeping time here. Births, weddings, changes of work and deaths will continue while you’re away. One year is 56 days.'
  if(f.mode)return views[f.mode][2](c)
  const w=weatherNow(c)
  return 'Day '+f.day+' · '+w.season+' · '+w.kind+' · '+alive(f).length+' neighbours · '+f.fund+' coin and '+f.food+' food in common.\n\n'+f.news.slice(0,3).join('\n')
}
function actions(c,add){
  if(c.hp<c.maxHp&&c.has('villageMalt'))choose(add,'malt','Drink Ada’s small beer (+4 health)','',()=>{
    c.heal(4);c.log('The first mouthful is sour as a crab apple. The rest goes down very well.')
  },{cost:{villageMalt:1},group:'Essentials'})
  if(c.hp<c.maxHp&&c.has('villageLunch'))choose(add,'eat','Eat a packed dinner (+7 health)','',()=>{
    c.heal(7);c.log('The cloth comes away from the crust. Something about the smell makes you want to go home.')
  },{cost:{villageLunch:1},group:'Essentials'})
  if(c.at!==lane){
    if(c.at==='orchard')coachReturn(c,add)
    return letterRoad(c,add)
  }
  const f=c.f
  if(!f.day){
    choose(add,'start','Take the rate book','Begin keeping village time. The families will age while you travel.',()=>open(c))
    return
  }
  if(!f.mode){
    if(Object.keys(f.mile.done).length)choose(add,'coach',f.coach.trip?'Resume the coach round':'Drive the second coach','Carry parcels, serve the passengers and unlock routes.',()=>menu(c,'coach','The horses know this road even in the dark.'),{group:'From the Cut'})
    for(const [id,[title,hint]] of Object.entries(views))if(title)choose(add,id,title,hint,()=>{
      f.yard=-1;f.detail='';f.page=0;f.bookView='history';f.grave=0;f.skip=0;menu(c,id,title+'.')
    },id==='entry'?{group:'At the desk'}:{})
    return
  }
  views[f.mode][3](c,add)
  choose(add,'lane','Back to Malt End','',()=>menu(c,'','You go out by the side door.'),{group:'Malt End'})
}
export default {
  id:'village',title:'The families of Malt End',needs:['inn','pair'],
  guide:{at:'green',text:'Take the rate book at Malt End and live among the families behind Brackenford Green.'},
  places:{[lane]:{name:'Malt End',links:['green'],desc:'Behind the bakehouse six yards open onto a narrow lane. A long cart passes close enough to the wall to scrape the whitewash off it.'}},
  items:{...workItems,...familyItems,...storyItems,...smallThings,...mileItems,...coachItems},
  init:()=>({...life(),...offices(),...domestic(),...bio(),...planning(),...intimate(),...mileState(),...coaches(),mode:'',yard:-1,focus:0,detail:'',meet:{},page:0,arc:''}),
  after(c,a,prev){
    if(c.f.other)returnedKey(c)
    travel(c,a,prev)
  },
  journal(c){
    const f=c.f
    if(!f.day)return
    const reminders=[]
    const due=dueSoon(c)
    if(due)reminders.push(due)
    if(f.dueHome&&f.roadDay)reminders.push('Return to '+f.people[f.spouse].name+' by day '+f.dueHome+'.')
    if(f.bairn)reminders.push('Long Cottage expects a child on day '+f.bairn+'.')
    if(f.stories.water?.run)reminders.push('A boat waits at the Cut in the clerk’s box.')
    if(f.stories.shirts?.step===2&&f.stories.shirts.until)reminders.push('Shirt contract by day '+f.stories.shirts.until+'.')
    if(f.stories.malt?.ada&&!f.stories.malt?.farewell&&person(f,1))reminders.push('Ada has about '+(f.people[1].end-f.day)+' days left.')
    if(reminders.length)return 'Malt End day '+f.day+'. '+reminders.join(' ')
  },
  tick,actions,scene,tests
}
