// Three linked caissons under a hull. A bag keeps its setting until ordered
// otherwise. Each letter of the current acts on one end or the middle,
// capitals lifting, small letters pushing down. Checkpoint strings are depths
// in bow / keel / stern order. Call stroke() for a preview OR an actual move.
export const holds=['bow','keel','stern']
export const bags=['flood','lock','blow']
const digits=s=>[...s].map(Number)
const ship=(name,start,trim,flow,beats,locks,gross,detail,ashore,bonus)=>({
  name,start,trim,flow,beats,locks,gross,detail,ashore,bonus
})
export const histories={
  pen:ship('Pigeon House','565','011','s.Kb',13,['455','232'],12,
    'The bearing from the Long Pen comes out at a steep angle below the salt. A great bronze cage, listed in the books as a house for carrying birds. Now that you know what to listen for, you can hear them.',
    'The cage surfaces. A wave runs out through the bars, and riding the top of it, still bound to the ring by a trace no thicker than wool, a white river dolphin. She is finding it very difficult to stay in the water.',
    'You lift the cast of a flipper from the lower locker. The right flipper of an animal named Pigeon. There are two lines of marks on the cast. Together they give a way through the sea wall below the Blue Sink.'),
  ringer:ship('Little Sunday','444','111','.',9,['234'],6,
    'A bell boat. The men aboard can live for years on the breath trapped in the bell. Someone below rings for the hour, always three beats slow.',
    'Your chains tighten. For some distance the little boat goes on ringing. Then she spills a roomful of stale air across the water. The last man off is the bell keeper. He insists he rang for help only once.',
    'A bronze tube rolls out of a locker. The maker has stamped TEST IN THE BLUE SINK on the mouthpiece. Behind the locker you find a receipt for selling this same boat for scrap, signed by the man who put you onto the wreck.'),
  horse:ship('The Horse Fair','645','211','S.bK.',11,['443','221'],9,
    'A painted carousel turned on this deck. The horses will run off the rail if the sea takes hold of their wheels. Lower the stern pump as you raise the bow.',
    'The roundabout comes through the surface turning at speed. A small cod goes four times round in a blue saddle, looks up in astonishment and hops off.',
    'A horse opens down the middle. In the hollow of its belly are tools for minting money and a cloth purse full of brass ears. “Those are children’s ferry tokens,” Petty says. “At Scald you had to be small enough to reach inside the horse.”'),
  lemon:ship('Lemon Prison','555','001','kB.sK',12,['435','123'],11,
    'The old quarantine cutter. A row of brass ventilators sticks out of the hull. When a current passes over them the lungs of the ship fill with yellow light.',
    'A smell of lemons for miles downwind. The surgeon is the first on the deck. He comes back with two dead trees in tubs. The roots are growing through the tubs into his arms.',
    'The roots are wrapped in the weekly sick list. Against every name the surgeon has written “Fit for travel.” Underneath, in a different hand, “Deny permission. Crew still employed pumping seawater into the bilges.”'),
  ransom:ship('Ransom of Kings','777','010','bKsB.kS',15,['565','343','112'],15,
    'A great stone palace dropped into the deep on a set of chains. The weight of the sea on the glass is sufficient to write your name in diamond.',
    'Thirteen columns come clear of the sea. Thirteen fountains continue to play, fed by the weight of the world below the palace. The chain gang hanging from the last cornice are carved out of salt.',
    'Behind each fountain is a handle. They run great cables down into the bed of the sea. One of them comes up with a diver’s mitten caught in the works. The thumb has been patched with the skin of a pink river dolphin.')
}
// These vessels are recoverable only after the player has sunk one. A new
// wreck of the same class replaces the old bearing. No unbounded ship list.
export const sunk={
  dispatch:['Green Ribbon','fox','454','.bK',['332'],'the last packet'],
  slaver:['The Undertaking','nurse','556','ksB.',['344'],'a cabin full of tools'],
  merchant:['Four Baskets','ram','435','S.b',['222'],'a chest of imported cuttings'],
  hunter:['Bad News','whip','665','kBs.',['454','233'],'the figureheads of the dead']
}
export function spec(key){
  if(Object.hasOwn(histories,key))return histories[key]
  const [name,,start,flow,locks,cargo]=sunk[key]
  return ship(name,start,'111',flow,12,locks,7,
    'Your own shot holes. Your own ship’s paint on the splintered rail. Hit every depth mark to free '+cargo+' and salvage the whole hull for your line.',
    'The old gun crews compare their work to the marks on the rising hull. A few look pleased. More fall silent.',
    'The last hawser brings up '+cargo+'. Your carpenters clap their hands as the water runs out between the decks.')
}
export const begin=(key,extra=0,iron=0)=>({
  key,depth:digits(spec(key).start),air:digits(spec(key).trim),wear:3+iron,k:0,t:0,left:spec(key).beats+extra,aid:'',spent:[],cast:false
})
export function water(a,offset=0){
  const w=spec(a.key).flow
  return w[(a.t+offset)%w.length]
}
export function current(letter){
  if(letter==='.')return 'still'
  return holds['BKS'.indexOf(letter.toUpperCase())]+('BKS'.includes(letter)?' up':' down')
}
const offset=(ch,i)=>ch==='BKS'[i]?1:ch==='bks'[i]?-1:0
export function stroke(a,i=-1,val=1) {
  const data=spec(a.key),ch=water(a),air=[...a.air]
  if(i>=0)air[i]=val
  const next=a.depth.map((d,j)=>{
    const surge=a.aid==='ram'?0:offset(ch,j)*(a.aid==='turn'?-1:1)
    const tow=a.aid==='pot'?1:0
    return Math.min(9,Math.max(0,d-(air[j]-1)-surge-tow))
  })
  const damage=Math.max(0,Math.max(...next)-Math.min(...next)-2)
  const lock=next.join('')===data.locks[a.k]
  const win=next.every(d=>d===0)
  const fail=damage>=a.wear||!win&&a.left===1
  return {next,damage,lock,win,fail,air}
}
export function advance(a,r) {
  a.depth=r.next;a.air=r.air;a.k+=Number(r.lock)
  a.wear-=r.damage;a.t++;a.left--
  if(a.aid)a.spent.push(a.aid)
  a.aid='';a.cast=false
}
export function prediction(r){
  return r.next.join(' / ')+(r.damage?' · lose '+r.damage+' rivet'+(r.damage===1?'':'s'):'')+
    (r.lock?' · latch!':'')+(r.fail?' · lines part':r.win?' · surface':'')
}
