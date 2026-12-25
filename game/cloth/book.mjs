// Pattern book. Dimensions are marked in the cutter's squares, not inches.
// Each piece must come from one length. A repeated size denotes paired pieces.
export const book={}
export const items={}
export const id=k=>'cloth'+k
export const word=k=>k[0].toUpperCase()+k.slice(1)
export const describe=t=>Object.entries(t).map(([k,v])=>word(k)+' +'+v).join(', ')
export const fibres={
  wool:['Wool','Carded fleece','The lanolin has been washed out. The crimp remains.','wool animal'],
  linen:['Linen','Dressed flax','Fine long fibres hanging straight from a flax comb.','linen flax plant'],
  cotton:['Cotton','Ginned cotton','Picked clean of seed and spread in a soft, even lap.','cotton plant'],
  silk:['Silk','Reeled silk','The dry thread still has a slight tack of gum.','silk animal'],
  hemp:['Hemp','Dressed hemp','Long coarse fibres, strong when wet.','hemp plant'],
  nettle:['Nettle','Nettle tow','The pale inner skin of the stems, combed and beaten.','nettle plant'],
  hair:['Goat hair','Combed underdown','Long guard hairs removed, a warm light lining fibre.','hair animal']
}
export const weaves={
  plain:['Tabby','One over, one under. Close, stable and easy to cut.'],
  twill:['Twill','Staggered floats make a supple diagonal rib.'],
  basket:['Basket weave','Paired threads make a distinct square grain.'],
  satin:['Satin face','Long floats make a lustrous surface. Easily snagged.'],
  fancy:['Figure','An irregular repeat cast by hand.'],
  felt:['Felt','Fibres matted tight under heat and pressure. No grain.']
}
export const dyes={
  red:['Madder','A cake of ground red root.'],
  blue:['Woad','A cake of deep indigo blue.'],
  yellow:['Weld','A little bag of yellow flower heads.'],
  black:['Oak black','Oak galls darkened with iron.'],
  white:['Chalk white','Fine white chalk for printing.'],
  brown:['Walnut','Dried hulls. Stains fingers for days.'],
  green:['Leaf green','Green lake from a double dip.'],
  purple:['Mulberry','An expensive compounded purple.'],
  rust:['Brick','A red ochre with a little weld.']
}
export function item(key,name,desc,value,tags,slot,traits) {
  items[id(key)]={name,desc,value,tags,...(slot?{slot,traits}:{})}
}
for(const [k,[name,roll,text,tags]] of Object.entries(fibres)) {
  const material=word(k),price={silk:7,hair:5,cotton:4,wool:3}[k]||2
  item(material,roll,text,price,'fiber prepared '+tags)
  item(material+'Warp',name+' warp','Hard twist. Stands the pull of the loom.',price+1,'thread yarn warp '+tags)
  item(material+'Fill',name+' weft','A loose, yielding twist. Covers the warp.',price+1,'thread yarn weft '+tags)
  item(material+'Ply',name+' two-ply','Two singles plied in the opposite direction. Use across or along.',price+2,'thread yarn ply '+tags)
  for(const kind of ['plain','twill','basket','satin','fancy']) {
    const title=kind==='basket'&&k==='hemp'?'Hemp canvas':name+' '+weaves[kind][0].toLowerCase()
    item(material+word(kind),title,weaves[kind][1]+' A whole undyed length for the cutting table.',price+5,'cloth textile bolt '+tags+' '+kind+(kind==='basket'?' canvas':''))
  }
}
for(const [col,[name,text]] of Object.entries(dyes))item('Ink'+word(col),name+' dyestuff',text,col==='purple'?6:3,'dye pigment '+col)
item('Fleece','Greasy fleece','A whole fleece rolled up from the tail end. Skirt, wash and card it in the wool room.',3,'fiber fleece wool raw animal')
item('Stalk','Flax sheaf','Pull it instead of cutting it to keep the full length. Ret at the mill pond.',2,'fiber flax raw plant')
item('Boll','Cotton bolls','A bag of open bolls with the seeds still in. Gin in the wool room.',3,'fiber cotton raw plant')
item('Cocoon','Silk waste','Pierced cocoons and tow. Comb and spin in the wool room.',4,'fiber silk raw animal')
item('Felt','Fulled wool felt','A spongy, heavy mat. Can be cut in any direction.',7,'cloth textile bolt felt wool')
item('Rag','Tailor’s cuttings','Clean strips of woven cloth. Patch, plait or stuff a cushion with these.',1,'scrap fabric rag textile')
item('Wadding','Quilt batting','Soft short fibres stitched between layers to hold air.',3,'stuffing textile batting')
item('Size','Starch paste','Thick boiled paste. Size a weak warp or print a resist.',2,'starch glue')
item('Tallow','Scoured wool grease','Recovered from the first wash. Softens shoes and keeps steel bright.',2,'oil grease wax')
item('Thread','Waxed sewing thread','Three ends drawn over wax. For strong seams and sail repairs.',4,'thread yarn cord')
item('Button','Horn buttons','Twelve plain discs bored in pairs. Strong enough for a working coat.',3,'fastener button horn')
item('Lace','Bobbin lace','A narrow scalloped insertion for fine linen or a silk collar.',7,'textile lace trim')
item('Tape','Woven tape','A firm narrow band with two true edges. Good for binding and straps.',3,'textile trim strap cord')
item('Canvas','Oiled sailcloth','A dense sheet brushed with warm oil. Fit to patch a sail or cut a rain cape.',10,'cloth textile canvas waterproof bolt hemp')
item('Shears','Long shears','Set the heavy blade on the table and let the cloth rise over it.',12,'tool steel shears','tool',{focus:2})
item('Thimble','Brass thimble','A short cap with dimples worked into it by hand.',8,'tool brass','hand',{focus:1})
item('Distaff','Spinning distaff','Willow, bound with a worn linen ribbon. Speeds spinning at the yard.',6,'tool wood spindle','tool',{craft:1})
item('Measure','Knotted measure','An apprentice’s gift. Marks spans, palms and the little finger joint.',9,'tool cord','tool',{focus:1,speech:1})
item('Pin','Pearl pin','A moon pearl on a long iron shank. Pin through the seam allowance.',17,'jewel pin pearl','charm',{speech:2,spirit:1})
item('Stamp','Calico block','The block cutters of the lower Orr leave one corner square to register the repeat.',9,'tool wood print','tool',{focus:1,lore:1})
item('Cart','Draper’s pack pony','Small and careful on cobbles. The pack frame takes two rolls on each side.',32,'animal horse carrier','mount',{haul:4,speed:1})
const groups={
  head:'Headwear',body:'Working clothes',coat:'Dress and outerwear',back:'Shoulders',feet:'Feet and hands',kit:'Carried goods',
  bed:'Bedroom',room:'Household'
}
export {groups}
function section(group,lines) {
  for(const [key,name,slot,size,price,traits,style,tags,desc] of lines) {
    const cuts=size.split(' ').map(pair=>[Number(pair[0]),Number(pair[1])])
    book[key]={group,name,cuts,slot,price,style,traits,tags}
    item(key,name,desc,price,'textile tailored '+(slot?'garment ':'furnishing ')+tags,slot,traits)
  }
}
section('head',[
  ['Cap','Dock cap','head','22 12',6,{rain:1},'work','cap hat','A shallow crown and a stiff little peak against spray.'],
  ['Coif','Tied coif','head','22 12',6,{focus:1},'plain','hat uniform','A close cap to keep loose hair clear of a wheel.'],
  ['Hood','Shoulder hood','head','23 23',10,{warmth:2},'hill','hood winter','Fitted around the cheeks and long enough to tuck into a coat.'],
  ['Wrap','Sun wrap','head','15 15',10,{fire:1,sight:1},'coast','hat desert','Wind it round the crown and leave the end to cover the neck.'],
  ['Veil','Processional veil','head','34',14,{spirit:1,speech:1},'formal','veil ceremonial','The front falls clear of the mouth so the words carry.'],
  ['Scarf','Dark kerchief','head','33',9,{stealth:1},'travel','scarf mask','Fold on the diagonal. Two corners tie behind the head.']
])
section('body',[
  ['Smock','Field smock','body','23 23 12 12',10,{haul:1},'plain','shirt work','Deep gathers across the chest ease the pull of a scythe.'],
  ['Shirt','Split riding shirt','body','24 24 13 13',15,{speed:1,haul:1},'travel','shirt riding','The skirts are divided to either side of a saddle.'],
  ['Apron','Smith’s apron','body','34 12 12',13,{fire:2},'work','apron uniform','An overlap keeps sparks out of the pockets.'],
  ['Vest','Padded jack','body','23 23 13 13',19,{guard:1,vigor:3},'work','armor padding','Multiple small panels keep the weight off the neck.'],
  ['Tunic','Longshore tunic','body','33 33 13 13',14,{sail:1,rain:1},'coast','shirt marine','The cuffs open at a tug if you go overboard.'],
  ['Gown','Infirmary gown','body','24 24 12 12',13,{heart:1},'plain','robe uniform','Fastens on the shoulder. Can be changed with very little movement.']
])
section('coat',[
  ['Coat','Drover’s greatcoat','body','34 34 13 13',24,{warmth:3,guard:1},'hill','coat winter','Two skirts and a high stand collar. Almost a bed when buttoned.'],
  ['Suit','Factor’s suit','body','23 23 13 13 12 12',23,{speech:2,guile:1},'formal','coat court','An upright cut, a row of sober buttons and a pocket for accounts.'],
  ['Dress','Pleated feast dress','body','33 33 23 23',23,{speech:2,spirit:1},'feast','dress court','A dropped shoulder and deep pleats that swing wide in a turn.'],
  ['Robe','Reading robe','body','34 34 13 13',22,{lore:1,focus:2},'formal','robe scholar','Fastens at the forearm to keep the sleeves off wet ink.'],
  ['Jersey','Deck jersey','body','33 33 13 13',18,{sail:2,warmth:1},'coast','shirt marine','Broad through the shoulders. A vent at the lower hem.'],
  ['Jacket','Reversible jacket','body','24 24 14 14',21,{stealth:2,speed:1},'travel','coat disguise','A different collar on each face. No exposed seam allowances.']
])
section('back',[
  ['Cape','Rain cape','back','34 34',16,{rain:2},'coast','cape cloak','An extra hand of cloth at the back drains the collar.'],
  ['Mantle','Council mantle','back','35 35',24,{heart:1,speech:1},'formal','cloak court','The weight falls from one shoulder, leaving the other arm free.'],
  ['Shawl','Market shawl','back','33',8,{warmth:1},'plain','scarf wrap','A broad square with a hand-rolled edge.'],
  ['Sling','Carrying sling','back','25 15',13,{haul:3},'work','strap carrier','A broad strap that spreads a burden across the back.'],
  ['Roll','Sleeping roll','back','36 36',19,{vigor:6,warmth:1},'hill','bedding blanket','Loops at each corner. Can be suspended over wet ground.'],
  ['Sash','Festival sash','back','16 16',13,{luck:1,speech:1},'feast','ribbon trim','Take it twice around the waist and leave one end out for dancing.']
])
section('feet',[
  ['Hose','Close hose','feet','13 13',8,{speed:1},'travel','hose sock','Shaped over a wooden ankle and closed with a flat seam.'],
  ['Socks','Bed socks','feet','12 12',5,{warmth:1},'hill','sock winter','No ridge of thread to press on a sore foot.'],
  ['Gaiters','Bog gaiters','feet','23 23',11,{rain:2,wild:1},'coast','boot waterproof','Tied under the instep to keep silt out of the shoe.'],
  ['Puttees','Marching wraps','feet','15 15',10,{haul:1,vigor:3},'work','sock boot','Long strips wound firmly from ankle to knee.'],
  ['Gloves','Work gloves','hand','22 22',10,{might:1,fire:1},'work','glove','An extra fold across each palm for hauling on rope.'],
  ['Mitts','Fingerless mitts','hand','12 12',7,{warmth:1,focus:1},'hill','glove winter','Keeps the joints warm and leaves the fingertips bare.']
])
section('kit',[
  ['Purse','Inside purse','charm','12 12',7,{stealth:1},'travel','pouch money','Worn under the arm. A loop threads through the neck cord.'],
  ['Book','Pattern wallet','offhand','22 22',11,{craft:1},'plain','pouch pattern','Oddments of cloth and a slip for a sheet of squared paper.'],
  ['Fan','Dance fan','offhand','23',10,{speech:1},'feast','fan court','Stitched to a row of thin splints.'],
  ['Signal','Signal pennant','offhand','14 14',11,{sail:1,sight:1},'coast','flag marine','Long and narrow to fly in light airs.'],
  ['Bag','Tool satchel','offhand','23 23 12',12,{haul:2,dig:1},'work','bag carrier','Pockets for small iron tools and a sleeve for the long rule.'],
  ['Band','Remembrance band','charm','13',7,{spirit:2},'formal','ribbon ceremonial','Two lines of chain stitch leave room for a name.']
])
section('bed',[
  ['Blanket','Winter blanket','','35 35',18,{},'hill','wool bedding blanket','A stout bound edge keeps the layers square.'],
  ['Coverlet','Summer coverlet','','34 34',16,{},'coast','cotton bedding blanket','Washable and light enough to dry on the rail.'],
  ['Bolster','Stuffed bolster','','23 12 12',9,{},'plain','cotton bedding cushion','A tube with gathered ends for a high bed.'],
  ['Sheet','Lodging sheet','','35 35',15,{},'plain','linen bedding','A turned-back top edge for a lodger’s mark.'],
  ['Quilt','Cradle quilt','','22 22 22 22',15,{},'feast','bedding quilt','Four square panels, joined with narrow seams.'],
  ['Curtain','Bed curtain','','25 25',13,{},'plain','linen curtain privacy','An overlap in the middle keeps the candle glow out.']
])
section('room',[
  ['Kilim','Striped floor rug','','26 26 26',20,{},'hill','wool rug carpet','Three long widths laid together so the bands run across the floor.'],
  ['Rush','Runner','','25 25',12,{},'work','linen rug carpet','Useful by the door in wet weather.'],
  ['Drape','Reception curtains','','35 35',24,{},'formal','silk curtain','Deep gathers and a heavy hem over the draught.'],
  ['Panel','Story hanging','','34 34',24,{},'feast','wool tapestry hanging','The two panels meet along a vertical line down the middle.'],
  ['Shade','Sun awning','','24 24 24',16,{},'coast','canvas shade tent','Three reinforced strips and a pocket for a pole.'],
  ['Cloth','Table linen','','33 33',13,{},'formal','linen tablecloth','Patterns meet at the centre seam.']
])
export const edges={
  plain:['Turned hem',{},{}],
  quilt:['Quilted',{clothWadding:1},{warmth:1}],
  wax:['Proofed',{oil:1},{rain:1}],
  welt:['Bound seams',{clothTape:1},{vigor:2}],
  stitch:['Saddle stitch',{clothThread:1},{haul:1}],
  pearl:['Lace insertion',{clothLace:1},{speech:1}],
  button:['Button stand',{clothButton:1},{focus:1}],
  patch:['Patch pockets',{clothRag:2},{dig:1}]
}
export const tones=['natural',...Object.keys(dyes)]
export const classes=['work','plain','formal','coast','hill','travel','feast']
export const base=(k)=>({k,ground:'natural',stripe:'natural',warp:'linen',weft:'linen',weave:'plain',motif:'solid',edge:'plain',fit:'easy',grade:1,number:0,hand:false})
export const row=(add,group)=>(key,label,hint,cb,disabled='',hours=1,cost={})=>add(key,label,{group,hint,disabled,hours,cost},cb)
export function brief(r) {
  return (r.hand?'#'+r.number+' ':'')+book[r.k].name+' · '+r.ground+(r.stripe!=='natural'&&r.stripe!==r.ground?'/'+r.stripe:'')+' '+r.motif+' · '+r.warp+(r.weft!==r.warp?'/'+r.weft:'')+' '+r.weave+' · '+r.fit+' · '+edges[r.edge][0]+' · grade '+r.grade+(r.mark?' · '+r.mark:'')
}
export const fitting={easy:{},close:{speed:1},loose:{haul:1},stage:{speech:1},lined:{warmth:1}}
export const matBonus={wool:{warmth:1},linen:{},silk:{speech:1},cotton:{vigor:1},hemp:{haul:1},nettle:{stealth:1},hair:{warmth:1}}
export function addTraits(t,more) {for(const [k,n] of Object.entries(more))t[k]=(t[k]||0)+n}
export function extra(r) {
  const t={}
  if(!r.hand)return t
  addTraits(t,edges[r.edge][2])
  if(r.grade>=2)addTraits(t,fitting[r.fit])
  if(r.grade>=3)addTraits(t,matBonus[r.weft])
  if(r.grade>=4)addTraits(t,{focus:1})
  return t
}
export const isFinished=k=>k.startsWith('cloth')&&Object.hasOwn(book,k.slice(5))
// Equipment stays on the first label. A counter or customer takes the
// first loose copy, with a fallback for the disabled single-copy offer.
export const spare=(c,k)=>c.wears(k)&&c.count(k)>1
export function wardrobe(c,loose=false) {
  return Object.keys(c.state.bag).filter(isFinished).map(k=>c.f.labels[k]?.[loose&&spare(c,k)?1:0]||base(k.slice(5)))
}
export function display(c,r) {
  return brief(r)+(c.wears(id(r.k))?' · wearing':'')
}
export function fileLabel(c,r) {
  const key=id(r.k)
  const rack=c.f.labels[key]??=[]
  if(c.wears(key)&&!rack.length)rack.push(base(r.k))
  rack.splice(c.wears(key)?1:0,0,r)
}
export function own(c,r) {
  const key=id(r.k)
  c.give(key)
  fileLabel(c,r)
}
export function consume(c,r) {
  const key=id(r.k)
  c.take(key)
  const rack=c.f.labels[key],index=rack?.indexOf(r)
  if(index>=0)rack.splice(index,1)
}
export function worn(c) {
  return wardrobe(c).filter(r=>c.wears(id(r.k)))
}
export const score=(c,key)=>c.trait(key)
export const hand=(c)=>c.rank('craft')+Math.floor(score(c,'focus')/2)
export const taste=(c)=>c.rank('heart')+score(c,'speech')
export const study=(c)=>c.rank('lore')+Math.floor(score(c,'sight')/2)
export function picks(list,page=0,n=6) {
  const last=Math.max(0,Math.ceil(list.length/n)-1)
  const start=Math.min(last,page)*n
  return {entries:list.slice(start,start+n),last,number:start/n}
}
export function pager(c,act,key,p) {
  if(p.last)act('next'+key,'Page '+(p.number+1)+' of '+(p.last+1)+' · next','Cycle through the remaining goods.',()=>{
    c.f[key]=(p.number+1)%(p.last+1)
    c.log('You turn the page.')
  },'',0)
}
