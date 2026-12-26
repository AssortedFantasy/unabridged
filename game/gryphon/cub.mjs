export const broods=['rookery','jesses','whitewing']
const tricks={
  stay:['Hold gates','Take a gate instead of a rider. Every trick includes this.'],
  spin:['Spin gold','Draw a second line from the cub to each new landing. Cuts captives and enemies.'],
  guard:['Draw fire','An enemy that could shoot the cub loses its whole volley. The cub always dodges.'],
  glass:['Call a reflection','Bring the glass rules into any battle. Strike for 2 and touch opposite each landing. Reflect the gold too.']
}
export function broodScene(c){
  const f=c.f,p=f.pet
  if(!p)return 'A rook’s nest has fallen out of the rafters. Under a tangle of knitting needles and old ribbons, something very small is pretending to be asleep. On one ankle it wears a black leather strap.'
  return [
    p.name+' · '+(p.away?'at home':tricks[p.trick][0]),
    f.won.whitewing?'A white mountain of a bird is asleep on the far battlement. A dozen little ones are trying to lift one of her wings.':f.won.jesses?'There is a map on the back of the receipt. The cub licks a finger of milk across a certain ledge in the west.':f.won.rookery?'The buyers give up one name. The Egg Baron.':'The mark on that black strap belongs to a fleet of slavers sailing under royal colours.',
    'The cub starts on C1. Call it to follow into every square you leave. Tell it to stay to hold a gate. Landing on it always trades places.'
  ].join('\n')
}
export function progress(c,id,b){
  const f=c.f,p=f.pet
  if(id==='rookery'){
    p.trick='spin';c.log(p.name+' steals a gold button and spends an entire afternoon drawing it out between beak and claw. Now the cub can spin a second line to whichever bird you move.')
  }
  if(id==='jesses'){
    p.trick='guard';p.caught=b.prisoner
    c.log((p.caught?'In the net, the little man of clay mouths a name. Somebody in the palace still owes him money. ':'A last puff of clay dust rises and disperses. ')+p.name+' has learnt to draw a whole volley and dance away untouched.')
  }
  if(id==='whitewing'){
    c.give('gryphonDown')
    c.log('The old bird brushes '+p.name+' with her beak. She has her own name for the little one and speaks it once into the palm of your hand. A tuft of soft down comes away.')
  }
}
export function roost(c,add,open){
  const f=c.f,p=f.pet
  add('stairs','Back down to the high mews',{group:'Travel',hours:0},()=>{
    c.move('gryphonCote');c.log('You duck under a low arch and come out into the sun.')
  })
  if(!p){
    add('foster','Take in the cub',{input:{label:'Name the cub',initial:'Pudding',limit:24},hint:'A third gryphon for the flight board. You can leave it safely here.'},name=>{
      const given=name||'Pudding'
      f.pet={name:given,trick:'stay',away:false}
      c.log('A great yawn, displaying one tooth. You hold out your arm and nearly fall over backwards. '+given+' weighs as much as an anvil.')
    })
    return
  }
  const next=broods.find(id=>!f.won[id])
  if(next)open(c,add,next)
  for(const [key,[title,hint]] of Object.entries(tricks)){
    if(key==='spin'&&!f.won.rookery||key==='guard'&&!f.won.jesses||key==='glass'&&!f.won.FG&&!f.won.BG&&!f.won.VG&&!c.state.bag.kiteLeech)continue
    if(key===p.trick&&!p.away)continue
    add('train'+key,title,{group:'Orders',hours:0,hint},()=>{
      p.trick=key;p.away=false;c.log(p.name+' demonstrates on a row of unsuspecting hens. '+hint)
    })
  }
  if(!p.away)add('leaveCub','Let the cub sleep',{group:'Orders',hours:0,hint:'Fly without a cub except on the three rookery sorties.'},()=>{
    p.away=true;c.log('Two turns, a third with the tail tucked in. Asleep.')
  })
  if(f.won.whitewing&&!p.home){
    add('nest','Find the family a home at the mews',{group:'The white brood',hint:'Permanent. The mother will watch your flights. One extra ward each sortie.'},()=>{
      p.home='mews';c.log('They line the yard with sailcloth and haul up the first of the long white rafters. '+p.name+' is put in charge of knots.')
    })
    add('wild','Open the western windows',{group:'The white brood',hint:'Permanent. Let the family run wild. They will chase prey and bring fish home.'},()=>{
      p.home='wind';p.hunt=c.hour
      c.log('The sky fills up with wings. One bird comes back with a twig and puts it carefully on the sill. '+p.name+' runs out after the others, takes three quick turns over the palace and comes home for tea.')
    })
    if(c.done('kite:harbour'))add('umbrella','Send them to the umbrella fleet',{group:'The white brood',hint:'Permanent. They help Kettle carry two more seats and track weather on the Wheel.'},()=>{
      p.home='kettle';c.mark('umbrella','Found work for the white brood on Kettle')
      c.log('All along the promenade the umbrellas lift off the ground. The deckhands catch at the handles. The very smallest of the gryphons has found a place in Doctor Pip’s hair.')
    })
  }
  if(p.home==='wind')add('catch','Share the hunt',{group:'The white brood',hint:'Two fish and a feather every 24 hours.',disabled:c.hour<p.hunt?'In '+(p.hunt-c.hour)+' h.':''},()=>{
    p.hunt=c.hour+24;c.give('fish',2);c.give('gryphonDown')
    c.log('A pair of silvery fish hang from a bit of blue silk on the latch. You never hear them come.')
  })
  if(p.caught&&f.won.crown&&!p.paid)add('salary','Present the Baron’s bill',{group:'The white brood',hint:'Find out whose orders the little man carried.'},()=>{
    p.paid=true;c.give('coin',12)
    c.log('The name under the fold is Berwin’s. He signed the order with a thumb dipped in milk. He wanted one for a pet.\n\nDoff makes him pay it out of his own purse. He is very quiet for a long time afterwards.')
  })
}
