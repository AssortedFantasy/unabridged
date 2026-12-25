// One parcel per address. The exposed edge is the back of the house.
// [name, purchase price, trade, risk, weather exposure, intended first resident, local history]
export const sites={
 green:['Carpenter’s Cut',10,1,'wind',1,0,'Number eight is the last house in a lane of seven. They took out number five to get the sawmill through, then took the mill away. There is good timber left in the foundations.'],
 market:['Red Thread Yard',24,4,'noise',2,3,'The yard backs onto the scales. The girls from the packing sheds eat here at noon, lining up their lunch tins on the step. The agent says they will stop coming if you ask.'],
 quay:['Waterman’s Steps',18,3,'water',3,1,'A boat can draw right up to the back door at the spring tides. The black line under the lintel is the mark for a bad year. A few inches above it, in pencil, the height of a child.'],
 woods:['Woodcock Fold',13,1,'wind',2,4,'A low house in a stand of trees too young for milling. The previous occupier walked one morning to the market and signed on as a sailor. He has not yet sent for his traps.'],
 fen:['Reed Chapel',12,1,'water',3,9,'Mud up to the windows. A little congregation has come to see that the benches go to a good home.'],
 mine:['Halfday Row',16,2,'noise',2,7,'They built the row between shifts, laying down the brickwork in layers that follow the seam. At dawn a steam hammer starts up under the beds.'],
 coast:['The Net Loft',21,3,'wind',3,2,'A drying frame stands on the seaward side. Below the loft the shore is thick with little wheels of red glass, worn smooth by the sea.'],
 pass:['The Weigh House',15,2,'cold',3,6,'A cattle road runs straight under the eaves. There is a heavy gate on the stable yard and an enormous pile of white dung on either side of it.'],
 ruin:['The School Orchard',19,2,'cold',1,5,'The school shut when the last master left for the coast. The children still come up here to play at lessons among the trees.'],
 free:['Heddle Street',30,5,'noise',3,10,'Ten families of weavers once shared a single great loom. The lint has been scraped off the walls but there is a thick seam of it behind the skirting, blue and soft to the touch.'],
 vine:['Place of the Bull',23,3,'dry',2,8,'Stone troughs down both sides of the street. In summer the owners fill them with drinking water and slices of lemon. Outsiders are expected to do the same.'],
 high:['Three Chimneys',17,2,'cold',4,6,'The chimneys feed into the same flue. A clever arrangement until the wind turns. An old guide shows you how to knot a rag over the mouth of the stove.'],
 rim:['Sailors’ Walk',25,4,'water',2,2,'The cookhouses stand on piles, each just tall enough for the next man to build a room beneath. You have a view of everything on the lower stove.'],
 frost:['The Winter Store',11,1,'cold',5,11,'Two doors, one above the other. You can still see the tracks of the last sled to use the upper one. A dead stove sits in the centre of the room.'],
 steppe:['The Horse Fair',16,3,'dry',3,4,'The fair has moved south. It comes back when the grass is high enough to hide a foal and the scouts can smell the hay under your roof.'],
 jade:['The Salt Pans',22,4,'water',4,9,'Crabs have made a mound of powdered brick halfway up the wall. The brick is from the footings. The man with the keys wishes you luck.'],
 sun:['Dyers’ Court',24,4,'dry',4,3,'A trough of indigo lies under a thick skin. In the courtyard the walls are painted white to keep out the heat. The blue handprints go no higher than your knee.'],
 brass:['The Tram Depot',26,5,'noise',4,7,'The night shift is coming off. A hundred men and women trudge through black mud in their stocking feet so as not to wake the day shift in the lofts.'],
 spire:['Hens’ Stair',32,5,'wind',3,10,'The yard hangs in space between two towers. The woman who shows it to you worked ten years with the outside gang and will come no further than the sill.'],
 orchard:['Cider Close',20,3,'dry',1,8,'A channel in the floor runs down to the old press. There is a respectable chance of making a living here if you can do without the shade of the western wall.'],
 court:['The Clerk’s Alms',29,4,'noise',1,5,'A bequest that passed from clerk to clerk until it came to a woman who already had a house. The porch is paved with rejected versions of the dedication.'],
 still:['Burnt Ferry',18,2,'water',2,11,'There is a house on the far shore exactly like this one. The boatman who last went across found the empty rooms were warm and the floor freshly swept.']
}
export const hazards={
  wind:'Gales hit rear rooms first. Build for strength or shelter them with a neighbour.',
  water:'The river rises at the back. Masonry, a bath and a caretaker help.',
  cold:'Cold weather wears out the house. Keep beds near kitchens.',
  noise:'Noise from the lane reaches front rooms. Curtains or a rug help people sleep.',
  dry:'Heat cracks thin walls. A cistern protects the whole plot.'
}
export const prices={freehold:'Own',credit:'Mortgage',trust:'Steward'}
export const start='deedsDesk', yard='deedsYard'
export const address=c=>c.f.at
export const site=c=>sites[c.f.at]
export const current=c=>c.f.houses[c.f.at]
export const households=c=>Object.values(c.f.houses)
export const adj=i=>[i-3,i+3,...(i%3?[i-1]:[]),...(i%3<2?[i+1]:[])].filter(k=>k>=0&&k<9)
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const sum=xs=>xs.reduce((x,y)=>x+y,0)
export const free={hours:0}
export const owned=(c,k)=>c.state.bag[k]>0
export const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export const fmt=n=>n>=0?'+'+n:String(n)
export const tile=i=>'ABC'[i%3]+(1+Math.floor(i/3))
export const tags=(c,k)=>c.items[k]?.tags || []
export const hasAny=(c,k,list)=>!!k&&list.split(' ').some(t=>tags(c,k).includes(t))
export const title=(c,k)=>c.items[k]?.name || k
export const credit=(f,n)=>{f.reserve+=n}
export const need=(f,n)=>n>f.reserve?'Need '+n+' coin in the estate account':''
export const reputation=(f,n)=>{f.rep=clamp(f.rep+n,-15,20)}
export const relate=(c,i,n)=>{c.f.opinion[i]=clamp(c.f.opinion[i]+n,-8,10)}
export const mark=(c,id,text)=>c.mark(id,text)
export const loc=(c,at)=>c.place(at).name
export function letter(f,message) {
  f.mail=[message,...f.mail].slice(0,8)
}
export function nav(f,menu,data={}) {
  f.menu=menu; f.page=0;Object.assign(f,data)
}
export function link(c,add,id,label,menu,hint='',group='House',data={}) {
  add(id,label,{...free,hint,group},()=>nav(c.f,menu,data))
}
export function pages(c,add,rows,fn,group='Turn the page',size=6) {
  const f=c.f,p=Math.min(f.page,Math.max(0,Math.ceil(rows.length/size)-1))
  rows.slice(p*size,p*size+size).forEach((row,k)=>fn(row,p*size+k))
  if(p) add('prev','Previous page',{...free,group},()=>{f.page=p-1})
  if((p+1)*size<rows.length) add('next','Next page ('+(p+2)+' of '+Math.ceil(rows.length/size)+')',{...free,group},()=>{f.page=p+1})
}

export const rooms={
 hall:['Hall','Front door. Furnish to improve the whole house.'],
 bed:['Bedroom','A bed to let or sleep in. Warmth, privacy and furnishings matter.'],
 stove:['Kitchen','Heats adjoining beds. Cooks provisions and increases wages here.'],
 cistern:['Cistern','Protects against heat and flooding. Feeds baths and gardens.'],
 bath:['Wash room','Helps the sick. Beside a cistern it runs as a public bath.'],
 bench:['Workshop','Makes goods for sale and repairs. Noise travels to adjoining beds.'],
 shop:['Shop','Sells produce. Most profitable on the lane in a busy settlement.'],
 plot:['Garden','Grows food and herbs. Needs daylight. A cistern helps.'],
 class:['Schoolroom','Teaches apprentices. Books or a paid teacher improve study.'],
 stable:['Stable','Earns teamsters’ fees at the lane. Smelly next to a bedroom.'],
 common:['Parlour','Shared meals bring neighbours together. Reduces overcrowding.'],
 sick:['Infirmary','Care for the injured. A neighbouring wash room helps.']
}
export const label=r=>rooms[r.kind][0]
export const cell=(kind,material='wood',grade=2)=>({kind,material,grade,wear:0,things:[],lease:null})
export const active=r=>!!r && r.wear<4
export const count=(h,type)=>h.plan.filter(r=>active(r)&&r.kind===type).length
export const near=(h,i,type)=>adj(i).some(k=>active(h.plan[k]) && h.plan[k].kind===type)
export const fittings=(c,r,t)=>!!r?.things.some(k=>hasAny(c,k,t))
export const residents=h=>h.plan.map(r=>r?.lease?.who).filter(i=>Number.isInteger(i))
export const leaseAt=(h,p)=>h.plan.findIndex(r=>r?.lease?.who===p)
export const vacant=h=>h.plan.map((r,i)=>active(r)&&r.kind==='bed'&&!r.lease?i:-1).filter(i=>i>=0)
export const headcount=h=>residents(h).length
export const waitingWeeks=(c,h)=>Math.floor(Math.max(0,c.hour-h.closed)/168)
export const staffed=(h,n)=>h.staff.includes(n)&&!h.backpay[n]
export function create(at,now,tenure,debt=0) {
  const plan=arr(9,()=>null)
  plan[7]=cell('hall')
  plan[4]=cell('bed')
  return {at,plan,tenure,debt,miss:0,staff:[],backpay:{},paid:{},closed:now,weeks:0,ledgers:[],
    count:0,wear:0,food:0,stock:0,medicine:0,maint:0,waits:[],strife:0,grace:0,policy:'share',saved:0,
    projects:[],law:'',notices:[],wins:[],road:0,hours:[],made:[],served:0,venue:'',bills:0,sick:0,
    casual:0,unrest:0,claim:false,train:0,ledger:'',notes:[],board:[],merits:0}
}
export const init=()=>({
  joined:false,menu:'',at:'green',origin:'green',last:'green',houses:{},page:0,room:4,kind:'',filter:'',who:0,
  reserve:0,rep:0,scout:false,mail:[],count:0,moves:0,evicted:[],opinion:arr(12,()=>0),cases:arr(12,()=>0),
  badges:[],bond:[],former:{},answers:{},fines:0,relief:0,dues:0,steward:0,placards:0,
  staffXP:arr(8,()=>0),industry:0,months:0,sold:{},freed:[],trained:[],law:'',chair:0,finished:0,
  benefit:{until:0,traits:{},name:''},visit:0,exits:0,tour:false,week:0,issue:0,stance:0
})
