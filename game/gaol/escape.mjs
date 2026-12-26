import {at,offer,move,day,next,count,give,friend,exits,exit,rooms,proof,quiet,shield,second} from './rules.mjs'
// The clock never advances on a corridor crossing. Notice is billed at
// departure. With a key you can run the entire service circuit in one bell.
const lines={
  Cell:['Wash','Mess','Yard'],Yard:['Cell','Mess','Wash','Mill','Sick','Book','Gate'],
  Mess:['Cell','Yard','Sick'],Wash:['Cell','Yard','Mill'],Mill:['Wash','Yard','Book'],
  Sick:['Mess','Yard','Book'],Book:['Sick','Yard','Mill','Gate'],Gate:['Book','Yard'],
  Flue:['Cell','Tank','Loft'],Tank:['Flue'],Loft:['Flue','Shelf'],Shelf:['Loft'],Belly:['Loft']
}
const secret=['Flue','Loft','Tank','Belly','Shelf']
const crew=(f,k)=>f.crew.includes(k)
const has=(c,k)=>!!c.state.bag[k]
const shift=c=>['Gate','Book','Mill','Sick','Mess','Cell','Wash','Yard'][Math.floor(c.time/3)]
const watch=c=>['Mill','Book','Gate','Sick'].includes(at(c))
const common=c=>count(c.f,'key')||c.has('gaolGap')||c.wears('gaolFile')
const bypass=(c,k)=>common(c)||(k==='Book'&&friend(c.f,'M'))||(k==='Sick'&&friend(c.f,'S'))||c.f.law.doors
function price(c,k){
  const f=c.f
  if(k==='Cell'||k==='Yard'||secret.includes(k))return 0
  const guard=shift(c)===k&&!count(f,'coat')&&c.trait('stealth')<2?1:0
  // The footholds come up underneath the shed. You never pass the night
  // porter, but can still climb out in full view of the washing patrol.
  if(bypass(c,k)||at(c)==='Flue'&&k==='Wash')return guard
  if(day(c))return guard+Number(k==='Gate'||k==='Book')*Number(!count(f,'coat'))
  return guard+(['Mess','Wash'].includes(k)?1:2)
}
export const wind=c=>['low','climbing','high','falling'][Math.floor(c.time/6)]

export function situation(c){
  const f=c.f,here=at(c)
  if(here==='Tank')return 'Water '+f.water+'/4. '+(f.valve===0?'Both valves shut.':f.valve>0?'Filling 1 per hour.':'Draining 1 per hour.')+' At zero you can walk to the copper adit. At four the black pipe leads out to the Lantern Sea.'+(f.open.pipe?' A wide gap gleams in the teeth.':' The iron teeth are shut.')
  if(here==='Shelf')return 'The wind is '+wind(c)+'. Climbing or high for a sail (06–17). Low or falling for the ropes (18–05).'
  if(here==='Loft')return 'Four chains disappear into a haze of heat. The fifth, the return chain, hangs down into a well. The bell ropes come up over the parapet.'
  if(here==='Belly')return 'The names on the lead figures are those of your neighbours. On every coin in every pocket the same man’s head. On every figure a different face.'
  if(here==='Flue')return 'One ladder to the roof. A slick banister down to the cistern. '+(f.open.nails?'The nails run up to the paving stone in the bleaching shed. '+(shift(c)==='Wash'?'A pair of hobnailed boots goes by overhead.':'The slab is quiet.'):'Across the hole you can see a line of square nails like footholds. On the last of them a scrap of calico.')
  return (day(c)?'Day shift.':'Night · side doors watched.')+' Patrol at '+rooms[shift(c)][0]+' until '+(Math.floor(c.time/3)+1)*3+'.'+(watch(c)&&!bypass(c,here)?' You can always slip back to the yard.':'')
}
export function ways(c,add){
  const here=at(c),f=c.f,walk=offer(c,add,'Crossings')
  let dest=lines[here]
  if(f.open.flue&&here==='Cell')dest=[...dest,'Flue']
  if(f.open.iron&&(here==='Mill'||here==='Loft'))dest=[...dest,here==='Mill'?'Loft':'Mill']
  if(f.open.chain&&here==='Loft')dest=[...dest,'Belly']
  if(f.open.drain&&(here==='Mess'||here==='Tank'))dest=[...dest,here==='Mess'?'Tank':'Mess']
  if(f.open.nails&&(here==='Wash'||here==='Flue'))dest=[...dest,here==='Wash'?'Flue':'Wash']
  if(!f.open.flue&&here==='Flue')dest=dest.filter(k=>k!=='Cell')
  if(here==='Flue'&&!dest.some(k=>!secret.includes(k)))dest=[...dest,'Cell']
  for(const k of dest){
    const heat=price(c,k)
    walk('to'+k,rooms[k][0],{hours:0,heat,hint:k===shift(c)?'Patrol':k==='Cell'||k==='Yard'?'Safe at roll call':''},()=>{
      if(k==='Cell'&&here==='Flue')f.open.flue=true
      move(c,k)
      c.log(heat&&!quiet(c)?'You catch the latch in your palm. Too late. A warder watches you go.':'You slip through to '+rooms[k][0]+'.')
    })
  }
  if(here!=='Cell'&&here!=='Yard'&&secret.includes(here)){
    walk('return','Crawl back to the gallery',{hours:0,hint:'Direct route to roll call'},()=>{
      f.open.flue=true;move(c,'Cell')
      c.log('Keep the light on your left. One shoulder through and roll. You come up inside a condemned fireplace, under the fiddle.')
    })
  }
}
function room(c,add){
  const f=c.f,here=at(c),act=offer(c,add,'Blind spots')
  if(here==='Cell'&&!f.open.flue){
    const light=count(f,'lamp')||friend(f,'T')||c.rank('wild')+c.trait('sight')>=3
    act('flue','Trace the draught behind the beds',{hint:'Permanent opening to the flue',disabled:light?'':'Find a lamp, befriend Tern or reach Wild + sight 3'},()=>{
      f.open.flue=true
      c.log('The fiddle swings on a little hook. The hook, if you pull up, comes away on a long bar. A fireplace opens in the wall. A flake of soot as big as a wing settles on the bed.')
    })
  }
  if(here==='Yard'){
    act('print','Take a print of Voss’s keys',{need:{tallow:1},heat:c.rank('guile')>=2?0:1,hint:'One impression for a key or pass'},()=>{
      give(f,'wax');c.xp('guile')
      c.log('You can just make out the crowned hound on the bow. On the other side the long sharp teeth.')
    })
    if(!f.seen.yard)act('square','Read the names on the squares',{hours:0},()=>{
      f.seen.yard=true;proof(c,'the paid men still on the weights')
      c.log('The mason who engraved these plates has long since been put to rest. His own square is very bright. The name on the weight is his as well. The weight is still warm.')
    })
  }
  if(here==='Mill'&&!f.open.iron){
    const open=friend(f,'B')||common(c)||c.has('gaolBrake')
    act('hatch','Undo the roof hatch',{heat:open?0:1,need:open?{}:{hook:1},hint:'Access the balance house. Bennet, a brake or a soft key saves the hook.'},()=>{
      f.open.iron=true;c.log('A man on a little iron seat goes up past your head asleep, two hands round a wheel. Behind him a ladder to the balance house.')
    })
  }
  if(here==='Mess'&&!f.open.drain){
    act('drain','Clear the drain under the sixth kettle',{need:common(c)?{}:{saw:1},hint:'Access the cistern. A soft key saves the saw.'},()=>{
      f.open.drain=true;c.log('Eight years of mutton fat, then cold clean air with a touch of copper in it.')
    })
  }
  if(here==='Flue'&&!f.open.nails)act('nails','Drive the square nails home',{need:{wire:1},hint:'Bypass the night door into the bleaching shed. The patrol can still see you.'},()=>{
    f.open.nails=true;c.log('A toe on each head and your nose in the monkey’s grip of a clothes peg. From here you can lift a paving stone in the shed.')
  })
  if(here==='Loft'){
    if(!f.open.chain)act('chain','Rig a seat on the return chain',{need:c.has('gaolBrake')?{}:{line:1},hint:'Permanent access to the opposite pan. A wheel brake saves the line.'},()=>{
      f.open.chain=true;proof(c,'the return chain')
      c.log('You descend a few turns as a trial. Walls of dull red brick shine in the dark. Someone has polished every last one with beeswax.')
    })
    if(!f.open.iron)act('ladder','Drop a ladder into the wire school',{hours:0},()=>{
      f.open.iron=true;c.log('It hits someone’s hand. The foreman curses whoever put a ladder on the end of a staircase.')
    })
    if(!second(c))act('muffle','Wind felt round the bell ropes',{need:{linen:1},hint:'Blind the guards through the next bell'},()=>{
      f.safe=Math.max(f.safe,c.hour+next(c));f.heat=0
      c.log('For one weighing every clapper in the place will be striking wool.')
    })
  }
  if(here==='Tank'){
    const level=f.water
    for(const [k,v,label] of [['fill',1,'Fill from the falls'],['empty',-1,'Drain into the mine'],['stop',0,'Shut both valves']]){
      if(f.valve===v)continue
      act(k,label,{hours:0,hint:'Change one level an hour, even outside'},()=>{
        f.valve=v;c.log(v===0?'The hollow iron ball bears down hard on its seat.':v>0?'An arc of water clears the rail and falls in hair-fine threads.':'A long brown tongue of rust appears on the far wall.')
      })
    }
    if(f.valve&&((level<4&&f.valve>0)||(level&&f.valve<0))){
      const h=f.valve>0?4-level:level
      act('ride','Wait for the '+(f.valve>0?'top':'bottom')+' mark',{scheduled:true,hours:h,hint:!second(c)&&h>=next(c)?'Crosses a weighing':''},()=>{
        c.log('You drape yourself over the mast and watch the stars in the tank.')
      })
    }
    if(!f.open.pipe)act('pipe','Lock the iron teeth open',{need:common(c)||c.has('gaolBrake')?{}:{hook:1},hint:'One opening serves both exits. A key or wheel brake saves the hook.'},()=>{
      f.open.pipe=true;c.log('You let the tips close on the keeper. They hold, quivering.')
    })
    if(!f.open.drain&&level===4)act('kick','Kick the grate out of the kitchen',{hours:0},()=>{
      f.open.drain=true;c.log('Half a dozen forks fall into the water. From the kitchen the cook shouts down to mind his feet.')
    })
  }
}
export function paths(c,add){
  const f=c.f,here=at(c)
  room(c,add)
  const act=offer(c,add,'Ways out')
  const n=f.crew.length+1
  const cap=max=>n>max?'Room for '+max+' including you':''
  // Escape is resolved before the next count. Each spent item is named.
  function run(k,label,text,opts={}){
    act(k,label,{hint:'To '+c.place(['Steps','House'].includes(exits[k][0])?'gaol'+exits[k][0]:exits[k][0]).name+' with your whole crew',...opts},()=>{
      c.xp('guile',2);exit(c,k,text)
    })
  }
  if(here==='Gate'){
    const stamp=has(c,'heistPardon')||c.has('gaolSeal')
    const pen=crew(f,'M')||c.has('gaolGap')
    run('paper','Walk out on forged papers',stamp?'The King’s own thumb. The dog on the stamp sniffs the one on the gate and the two seem to know each other.':'The beadle reads every word with his finger. Back at the top a second time he stops to worry a full stop. Then he sets his hand to the bottom.',{
      need:stamp?{}:pen?{blank:n}:{pass:n},disabled:!day(c)?'Office open 06–17':'',
      hint:stamp?'Royal seal covers everyone':'One pass per person, or blanks with Mab in your crew. Day only.'
    })
    run('army','Lead a squad down the bridge','The oldest warder in the prison comes to attention. For a moment you see him at seventeen, shoulders back, very young moustache. The length of the bridge he keeps you in step.',{
      need:has(c,'hostPass')?{}:{coat:1},disabled:has(c,'hostPass')||c.rank('blade')>=2||crew(f,'B')?'':'Take Bennet, reach Blade 2 or bring Three seals',
      hint:'One grey coat covers everyone. Three seals replace both requirements.'
    })
  }
  if(here==='Wash'){
    if(!f.open.cart)act('cut','Open a compartment under the linen cart',{need:common(c)?{}:{saw:1},hint:'Room for three. A key saves the saw.'},()=>{
      f.open.cart=true;c.log('Room for three under the linen. The little flap opens to the back and you can see where you’ve been.')
    })
    if(f.open.cart)run('cart','Ride down under the clean sheets','Between your cheek and the broad back of a flea, a smell comes creeping up the hill. Coffee and tar and hot shellfish. You roll out in the street at Lorn among the inns and the bawdy houses.',{
      disabled:cap(3)||(![7,13,19].includes(c.time)&&!shield(c)?'Carts at 07, 13 and 19, or buy blind hours':''),
      hint:'Up to three. Leaves at 07, 13, 19 or while covered by a bribe.'
    })
  }
  if(here==='Sick'){
    const doc=friend(f,'S')||c.has('gaolBird')||has(c,'hallLatch')
    const breath=f.pledge.S==='secret'||has(c,'afterLung')||has(c,'hallLatch')
    run('death','Sign on for burial','The part of the journey you remember is the last ten yards. The boatman has put coins on your eyelids and as he lifts them off, one after the other, daylight comes back the colour of moss.',{
      need:{...doc?{}:{shroud:n},...breath?{}:{drug:n}},disabled:cap(2),
      hint:'Two at most. One sleep oil and one sheet each. Dorn signs for sheets. A spare breath or her egg boat saves oil. Hare’s latch waives both.'
    })
  }
  if(here==='Tank'&&f.open.pipe){
    const air=crew(f,'T')||c.has('gaolOar')||has(c,'afterLung')
    run('dive','Shoot the spillway','It goes dark, and goes on going dark. Once in the heart of the hill you think you have turned over. Then a little star just ahead grows into a green lantern. The first thing you hear is a baby crying on a steamer.',{
      need:air?{}:{float:n},disabled:f.water!==4?'Fill the cistern to 4':'',
      hint:'One bladder each at level 4. Tern in the crew, a pilot’s oar or a spare breath covers all.'
    })
    run('mine','Walk the dry pipe','A low hum of voices all around. At the first crack the sound divides into a hundred conversations, a man singing, the knock of a pick. A whole world going about its business.',{
      disabled:f.water?'Drain the cistern to 0':count(f,'lamp')||c.rank('wild')>=2||c.has('gaolBrake')?'':'Carry a lamp, bring a wheel brake or reach Wild 2',
      hint:'Dry pipe. A lamp, Wild 2 or a wheel brake guides the whole crew.'
    })
  }
  if(here==='Shelf'){
    const lift=crew(f,'B')||c.has('gaolBrake')||has(c,'silkLace')
    run('rope','Lower yourselves into the heather','The sun goes out midway down. For some time you hang with your boots tucked up, watching the last light moving on the hill. It’s the hill that is moving. You let go as it passes under.',{
      need:{line:lift?1:n,hook:1},disabled:day(c)?'Ropes after 18, before 06':'',hint:'One hook and a line each at night. Bennet in the crew, a wheel brake or surgeon’s lace lets everyone share one line.'
    })
    run('kite','Run off the cliff','You pass very close to a buzzard. Her hot dark eye closes for a moment against the glare of the sail. In half an hour you have left every bird but the swifts below.',{
      need:has(c,'hallFeather')?{}:{kite:Math.ceil(n/2)},disabled:!day(c)?'Thermals 06–17':'',
      hint:'Daylight. One sail per pair, or show Noll’s card to a rook.'
    })
  }
}
// Clues stay available in every room, even after escaping and returning.
export function plans(c){
  return [
    'A weighing at 06 and 18. Be in your cell or the yard when the clock strikes, even during a job. Pack a double in your cell or bribe a guard for cover. A search costs up to two eyes, your escorts and your cover. If you came in from outside they’ll put you to work for eight hours.',
    'The bridge. Impressions from the yard fit both passes and keys. Papers by day at the dog gate, military escort any time with a grey coat. A coat stops patrols. A soft key opens service doors.',
    'Lorn. Saw open the cart in the bleaching shed. Up to three at 07, 13 or 19. Stillwater. Shrouds and sleep oil at the ward, two at most.',
    'Copper. Lamp behind the beds or saw under the kettles. Follow the flue down. Hook open the pipe. At zero, walk by lamplight. At four, a bladder each to the Lantern Sea.',
    'Houndfell. Up the flue or hook the hatch at wire school. A hook and line on the pastures at night, or a sail by day for the Blue Stair. Rig the return chain in the balance house if you fancy your chances against a king.'
  ].join('\n\n')
}



