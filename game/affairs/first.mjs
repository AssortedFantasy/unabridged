import {person,holder,responsive,finish} from './people.mjs'

const meals=[
 ['Thick soup','soft, hot', 'Soup up to the brim. Caz walks with a swimming step that carries it to the table without losing a drop.'],
 ['Cold ox tongue','cold, rich','He shaves off curls of pink meat into the good blue dish.'],
 ['Pickled cucumbers','cold, sharp','The pickle goes round the table a second time.'],
 ['Fried belly','hot, rich','A spit of fat hits the back of his wrist. There’s a constellation there already.']
]
const company=[
 ['Mother Marn','“All I want is a bit of something rich.”',[1,3]],
 ['Aunt Van','“Can’t be doing with cold food. Not again.”',[0,3]],
 ['Mr Treck','“Left my teeth at the opera.” He’ll need something soft.',[0]]
]
const stone=[
 ['A mouth','warm • shallow','You feel the dimples at the corners before you know that what’s buried here is a smile.'],
 ['An ear','cool • deep','In the curl of the ear a tiny shell of wax. Liv picks it out with the tip of her penknife.'],
 ['A fist','warm • deep','A thumb. Four clenched fingers. A little space in the middle where something ought to be.'],
 ['A rope','cool • shallow','Each strand is made up of seven finer ones. One of them has parted.']
]
const race=[
 ['The shambles','A short run with a tailwind.',2,1],
 ['The lantern tower','The false Milk knows the way through the windows.',4,2],
 ['The long pool','A fair current over the water.',2,1],
 ['Cuplight','Straight up the side of a building.',3,2]
]
export function opening(c){
 const r=holder(c),p=person(c)
 if(!r.step)return p.door
 if(c.f.focus==='c'){
   const [n,w]=company[r.meals.length]
   return 'Caz has four dishes and three guests. Serve one each. Keep the last for yourselves. Mother wants rich food, Van wants hot and Treck needs soft. A clean sweep might win Caz a proper stove.\n\n'+n+' next. '+w+' Satisfied '+r.fed+'/3.'
 }
 if(c.f.focus==='l'){
   return 'An old carving under the crust of the stone. Liv will cut where you tell her. Three blows in all. The warm patches are human. Free the two parts of one sailor, or the rope and the hand that once held it. A deep cut takes two blows.\n\n'+r.cuts+' blows left. Exposed '+(r.stone.map(i=>stone[i][0]).join(', ')||'nothing yet')+'.'
 }
 const [n,w,s,b]=race[r.leg]
 return 'Pip calls the race. You signal the real Milk with flags. Win outright. A tie will go to the ringer.\n\n'+n+' · '+w+' Rival flies '+s+'. Sprint costs '+b+' strength. Lead '+r.lead+' · strength '+r.fuel+'/4. Ahead lie '+(race.slice(r.leg+1).map(a=>a[0]+' ('+a[2]+')').join(', ')||'only the loft')+'.'
}
export function openingActions(c,add){
 const r=holder(c),p=person(c),k=c.f.focus
 if(!r.step){
   add('meet',({c:'Tie on a spare apron',l:'Offer to sit for Liv',p:'Take the race flags'})[k],{},()=>{
     Object.assign(r,k==='c'?{meals:[],fed:0}:k==='l'?{cuts:3,stone:[]}:{lead:0,fuel:4,leg:0})
     r.step=1
     c.log(p.hello)
   })
   return
 }
 if(k==='c'){
   const [n,,likes]=company[r.meals.length]
   meals.forEach(([meal,qualities,line],i)=>{
     if(r.meals.includes(i))return
     add('dish'+i,'Give '+n+' the '+meal.toLowerCase(),{hint:qualities,hours:0},()=>{
       r.meals.push(i)
       const good=likes.includes(i)||(r.extra&&r.meals.length===3)
       if(good)r.fed++
       c.log(line+(good?' A little hum of pleasure.':' A polite but decisive turn of the fork.'))
       if(r.meals.length<3)return
       const left=meals.findIndex((x,j)=>!r.meals.includes(j))
       responsive(c,r,left===2?1:0,r.fed>=2?1:0,'You divide the '+meals[left][0].toLowerCase()+'. '+(left===2?'“Is that all we’re having?” You send Caz out for bread. He comes back whistling.':'Caz asks if you’re going to eat that last bit.'))
       finish(c,r,r.fed===3,r.fed===3?'Treck leaves a key to a shed full of broken stoves. “Take as many bits as it needs.”':'Treck gives the dog his leftovers. “Glad someone enjoys it.”')
     })
   })
   if(!r.extra&&c.has('bread'))add('toast','Soak bread in gravy for Treck',{cost:{bread:1},hint:'Give him something soft alongside any dish.'},()=>{
     r.extra=true
     c.log('You set it to soak. Treck unbuttons his waistcoat.')
   })
   return
 }
 if(k==='l'){
   stone.forEach(([name,clue,line],i)=>{
     const cost=i===1||i===2?2:1
     if(r.stone.includes(i)||cost>r.cuts)return
     add('chisel'+i,'Clear the '+clue.replace(' • ', ' ')+' patch',{hint:cost+' blow'+(cost>1?'s':'')+(r.read?' · '+name:''),hours:0},()=>{
       r.stone.push(i);r.cuts-=cost;c.log(line)
       if(r.cuts&&stone.some((_,j)=>!r.stone.includes(j)&&(!(j===1||j===2)||r.cuts>=2)))return
       const has=i=>r.stone.includes(i)
       const pair=has(0)&&has(1)||has(2)&&has(3)
       responsive(c,r,has(0)&&has(3)?1:0,pair?1:0,has(0)&&has(1)?'There is a lead pipe between mouth and ear. Liv whispers into it. “You can stop posing now.”':has(2)&&has(3)?'She cuts the rope quite free. It swings in a marble hand.':has(0)&&has(3)?'“You were perfectly right to ignore me.” The rope comes out of the mouth like a very long sentence.':'You lend the figure a little of yourself, in the shape of the missing parts.')
       finish(c,r,pair,pair?'The Institution buys it as it stands. Liv can afford a second bench.':'“They won’t give a penny for that. Let’s take it home.”')
     })
   })
   if(!r.read)add('read','Tap the crust and listen',{hours:c.rank('craft')>=2?0:2,hint:'Identify all four parts.'},()=>{
     r.read=true;c.log('High notes for the fine work. A deep ring where the stone is solid.')
   })
   return
 }
 const [, ,speed,burn]=race[r.leg]
 for(const [id,title,n,cost,line] of [
   ['burst','Sprint',4,burn,'The wings beat so fast you can’t pick out a single feather.'],
   ['sail','Ride the wind',2,0,'Pip lowers their voice. “Save some, darling.”'],
   ['dip','Dip for water',1,-2,'Milk skims low, taking a drink on the wing.']
 ]){
   add(id,title+' · fly '+n,{disabled:cost>r.fuel?'Too tired':'',hours:0,hint:cost<0?'Recover 2 strength.':cost?'Spend '+cost+' strength.':'Keep strength.'},()=>{
     r.fuel=Math.min(4,r.fuel-cost);r.lead+=n-speed;r.leg++
     c.log(line)
     if(r.leg<4)return
     responsive(c,r,r.lead>=2?1:0,r.fuel||r.lead>0?1:0,'The bird comes to rest on your wrist. You can feel the heart directly through the bone.')
     finish(c,r,r.lead>0,r.lead>0?'“First by '+r.lead+'!” Pip gets a photograph of both birds in the same frame for the Pink. “There you are. Evidence.”':'The steward has eyes only for the first bird through the door. Pip gets a very good story printed under the heading TWO MILKS, NO CREAM.')
   })
 }
}
