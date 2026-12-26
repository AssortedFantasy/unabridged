// The well climbs its mast. Positive speeds mean away from the deck.
// Six unique keepsakes, with no renewable coin for pumping in place.
const relics=[
 [2,1,'Rose comb','A sea egg is carved on the back. The tines run in pairs like a sea bird’s feet. Pera will know what to do with this.','bannerComb'],
 [5,2,'Padded shoe','A small horseshoe lined with wad. An iron loop accepts the end of a cane. Tor has six like it.','bannerShoe'],
 [9,3,'Crown of soundings','A child’s crown, dented to the exact shape of a sounding weight. Inside, scratched with a pin, are the words “I asked them to lower me.”','bannerDiadem'],
 [3,2,'Tin lighthouse','A tiny working lamp in an ivory tower. When lit it shows a narrow cot, and two children lying top to tail.','bannerLamp'],
 [7,1,'Spool of voices','“One queen on the line,” calls Mother Tag’s voice from the spool. “One boy holding.” Behind her a baby is laughing.','bannerSpool'],
 [11,3,'A hollow anchor','A hand comes through the hawse hole, unpicks the knots of your guide rope and beckons. The woman you draw out is old enough to be the Regent’s mother. “Would you ask my boy to bring my teeth?”']
]
const flow=[1,1,0,-1,-1,0]
const depth=d=>d.shaft?11:9
const phase=d=>flow[d.beat%6]
const wind=v=>v>0?'up '+v:v<0?'down '+(-v):'level'
const wellAt=(d,i)=>Math.floor(i/3)===d.shaft
const missing=(f,d)=>relics.map((_,i)=>i).filter(i=>wellAt(d,i)&&!f.catch.includes(i)&&!d.cargo.includes(i))
const mass=d=>d.cargo.reduce((n,i)=>n+relics[i][1],0)
const stow=d=>d.cargo.map(i=>relics[i][2]).join(', ')||'empty'
function project(d,k){
 const change=k==='light'?1:k==='sink'?-1:0
 const lift=Math.max(-2,Math.min(2,d.lift+change))
 const drag=Math.floor(mass(d)/2)
 const v=k==='hook'?0:Math.max(-3,Math.min(3,lift+phase(d)-drag))
 const raw=d.z+v
 const knock=raw>depth(d)?2:0
 return {lift,v,z:Math.max(0,Math.min(depth(d),raw)),air:Math.max(0,d.air-1-knock),knock}
}
function launch(c,shaft){
 const f=c.f
 const air=12+(f.sky[3].berth===0?3:0)+(f.sky[3].berth===4?1:0)+Math.min(3,c.trait('sail'))+Number(!!f.track?.won)
 f.bell={shaft,z:0,lift:1,air,beat:0,cargo:[]}
 c.log((shaft?'You follow a smaller mast through the whitewash of a forgotten cabin.':'Tag gives the brass diving bell a tap with her knuckle. It answers with a soft, incredibly high ping.')+' Water washes up over your boots. Climb into the well, hook the cargo at its height, then come down to the deck.')
}
function land(c){
 const f=c.f,d=f.bell
 for(const i of d.cargo){
   f.catch.push(i)
   const [, ,n,text,item]=relics[i]
   c.log(n+'. '+text)
   if(item)c.give(item)
   c.xp('wild')
   if(i===2)c.mark('crown','Recovered the crown of soundings')
   if(i===5){
     c.mark('mother','Found the old Queen in the hollow anchor')
     c.give('coin',9)
   }
 }
 if(f.catch.length===6){
   c.mark('well','Emptied the two wells of Keels')
   c.give('bannerLead')
 }
 f.bell=null
 c.log('The bell rattles home on the deck.'+(d.cargo.includes(2)?' Water begins to run up a second mast.':''))
}
export function wellText(f){
 const d=f.bell
 if(!d)return 'Six ships have lately come into harbour without moving an inch. Water climbs their masts from the wells beneath. Tag stands on the foredeck of the tallest with her good ear against the wood. “Somebody is knocking.”\n\nSaved · '+(f.catch.map(i=>relics[i][2]).join(', ')||'nothing yet')
 return ['Bell '+d.z+'/'+depth(d)+' · air '+d.air+' · lift '+d.lift+' · load '+mass(d)+'/4 · '+stow(d),
   'Current now and next two · '+[0,1,2].map(i=>wind(flow[(d.beat+i)%6])).join(', '),
   'To hook · '+(missing(f,d).map(i=>relics[i][2]+' at '+relics[i][0]+' (load '+relics[i][1]+')').join(', ')||'clear'),
   'Motion = lift + current − one per two load. Hook holds still. Get back to 0 before air runs out.'].join('\n\n')
}
export function wellActions(c,add){
 const f=c.f,d=f.bell
 if(!d){
   for(const shaft of [0,1])if((!shaft||f.catch.includes(2))&&missing(f,{shaft,cargo:[]}).length)add('well'+shaft,shaft?'Enter the cabin well':'Enter the great well',{hint:'Sail adds air. Find a crown in the great well to open the cabin.'},()=>launch(c,shaft))
   if(f.catch.includes(5))add('tea','Take tea with the old Queen',{hours:0},()=>{
     c.log('“We had thirty years. I spent the last six trying to unhook us from that star. A boat cannot change its course when it is anchored. The only way I could get down that pipe was to be the lead.” She smiles. “My son meant to fetch me out with all the engines of his war.”')
   })
   return
 }
 const moves=[['light','Fill bladder · +1 lift'],['drift','Ride the current'],['sink','Vent · −1 lift'],['hook','Hold to the mast']]
 const find=missing(f,d).find(i=>relics[i][0]===d.z)
 if(find!==undefined&&mass(d)+relics[find][1]<=4)moves.unshift(['take','Hook '+relics[find][2]])
 for(const [k,label] of moves){
   if((k==='light'&&d.lift===2)||(k==='sink'&&d.lift===-2))continue
   const p=project(d,k==='take'?'hook':k)
   const home=p.z===0&&d.z>0
   add('dive'+k,label,{group:'Bell',hours:0,hint:'Height '+p.z+', lift '+p.lift+', air '+p.air+'. '+(p.knock?'Strike the cap. Lose two extra air. ':'')+(home?'Land cargo.':!p.air?'Emergency tow. Lose this load.':'')},()=>{
     if(k==='take')d.cargo.push(find)
     d.z=p.z;d.air=p.air;d.lift=p.lift;d.beat++
     if(home)return land(c)
     if(!p.air){
       f.bell=null
       c.log('The emergency line snaps taut. Tag tows you back, shedding your load on the way. Everything loose returns to its old height.')
     }else c.log(label+'. '+(p.knock?'Your skull meets the cupola. ':'')+(k==='take'?'A sudden weight below your feet.':'Bell at '+p.z+'.'))
   })
 }
 add('tow','Signal for a tow',{hours:0,group:'Bell',hint:'Return to deck without this load.'},()=>{
   f.bell=null;c.log('Tag winds you in. Your cargo floats back into the well.')
 })
}
