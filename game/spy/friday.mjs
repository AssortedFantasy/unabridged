// The paper sea uses the CURRENT press at launch. Neither the watch nor
// printing a different sheet is required. Positions are 1-based post numbers.
import {posts,powers,raise,cool,flare,perk} from './world.mjs'
import {doors,joins} from './fold.mjs'

const jobs=[
 {name:'The last bushel',wind:9,start:2,
   brief:'“Twenty years on an apple boat,” Mara says. “The smell gets you about the third week.” Find the people whose names are cut into the skins. Deliver three apples before the wind drops.',
   cargo:[
    [2,1,'Gannet','A little yellow apple hits the windowsill. A hand reaches through the shutters and catches it. For a very long time nothing happens. Then, from behind the blinds, you hear a person eating.'],
    [2,4,'The modeller','The apple is lowered into the hollow dog. It takes the full weight of a man jumping on the tail to squeeze the juice out. The little houses turn pink.'],
    [1,5,'The girl in the chair','Inside the curtain a woman in her thirties puts on a bib and patiently accepts a quartered apple. The skin comes off in one long, even strip.'],
    [3,6,'The old gardener','The gardener is long dead. You put the apple into the hand of his stone likeness. The hand closes.']
   ],
   home:'There was something else in the fruit. Fourteen rows of tiny black seeds. Mara shows you how the husks open, how to ease out a wet little person. “They paid us by the head,” she says. “None of us thought to do the arithmetic.”'},
 {name:'For the size of my thumb',wind:8,start:4,
   brief:'The seeds are a naval landing party drawn from a press gang. The future admiral is travelling in the face of a watch. Carry three parties home. The officer takes both berths. His unit will come with him if he gets away.',
   cargo:[
    [4,2,'The officer','He steps out of the case, makes a small, wet bow. His left hand whistles an entire unit of young men out of an ink bottle. They throw him up in the air like a bridegroom.',2],
    [4,6,'The drum corps','At the Birdbath the drummers climb out one by one. You can feel the beat through the soles of your shoes before you can hear a thing.'],
    [3,1,'The cooks','“Same trick that worked on us,” one of the cooks explains. Her frying pan is as big as a shield. “You can feed a hundred with a pea.”'],
    [5,2,'The first mate','His mother has been standing on the same broken piling since the day they put to sea. The tide makes the introduction.']
   ],
   home:'The first mate has left you a bundle of orders. A great gun has been made so small the Admiralty can take it through a nursery inspection. There’s a mountain inside. The shell will be allowed to reach its natural size before it lands.'},
 {name:'A mountain in flight',wind:8,start:6,
   brief:'Build a shelter large enough to catch a mountain. Carry all four panels to the target. The target moves after each pair of beats. Land where the sight will be after your move. The second panel brought aboard always fits under the first.',
   cargo:[
    [6,0,'Blue silk','The panel streams away in the wind. A seamstress hooks the far edge with an umbrella.'],
    [2,0,'Petticoat','A lady-in-waiting puts both her hands round her waist and laughs into the wind.'],
    [1,0,'Bellows','Two men jump out on the stretched leather and start to pump.'],
    [4,0,'Ship’s flag','The lion in the field of red has hold of a corner in its teeth.'],
   ],
   home:'What comes down out of the silver sky is a mountain. There is still snow on the north face. Under the silk the streets darken very gently, as if towards evening. A dozen women lean down, take a tuck in the cloth and turn a whole mountain into a mound. A goat on the summit leaps clear.'}
]
// This last passage moves the SAME personal effects in either direction.
// The first landfall after collecting both decides where the inquest sits.
const inquest={
 name:'The last pocket',wind:7,start:2,
 brief:'“You’ve given me another apple,” Gannet says. “What I asked for was the man.” Mara lays out the two things left of him. Fetch his coat at 4 and his name at 5, in either order. Only with both aboard can you land at 1 for the house, 3 for the workers or 6 for the pension. That landing is final.',
 cargo:[[4,0,'Eli’s coat','Gannet goes through his pockets one last time.'],[5,0,'Eli’s name','The letters stand up like little men.']]
}
function settle(c,r){
 const f=c.f,h=f.crease,a=f.people[1],lost=a.favour==='hard'
 h.run=null
 h.widow=r.at===1?'home':r.at===3?'line':'rent'
 c.log('Death by misadventure, twenty years ago last Wednesday. A man in a sick berth in the little ship, carefully cutting his wife’s name into the apple with the last of his strength. He got the spelling wrong. “He always did,” she says, and that is how she knows it was him.')
 if(r.at===1){
   c.log(lost?'The boys have measured everything except the front step. Under the stone is a deed of gift. Gannet sends them the billiard table by public carrier, one piece at a time. The money you made selling the bell won’t buy her forgiveness. She gives you a job repainting the room.':
     'She turns the billiard room into a hostel. The boys keep the table on condition they show the travellers how to make a bed on it. By the end of the week every pocket has a nightcap hanging out of it.')
   a.owed=-1;a.exposed=false;a.trust=3
   c.log('Full trust. No second contract remains. Friends at the house give one extra protection at Sandglass.')
 }else if(r.at===3){
   c.log('The press gang’s wage book falls out of a seam. With a list of names and twenty years’ arrears the families buy a little factory. Their first order is for a hundred new hinges, to join all the rooms at once.')
   raise(c,2,2);cool(f,3)
   c.log('Two standing with Pots. Three less tension. Each printed cellar now shelters its two neighbourhoods.')
 }else{
   c.log('The chief clerk agrees that a coat with a man’s name in it is a body, in law. Gannet takes twenty years’ pension in two heavy bags and a third very small one. That one is for you.')
   c.give('coin',14);c.give('spyChalk')
 }
 c.mark('eli','Gave Gannet the last of her sailor')
}
const ring=n=>(n+5)%6+1
const title=i=>i+' '+posts[i-1].name
const scope=t=>[3,1,5,2,6,4][Math.floor(t/2)%6]
function destination(a,t){return a[1]||scope(t)}
function weight(r){return r.hold.reduce((v,i)=>v+(r.cargo[i][4]||1),0)}
function patrol(r,t){
 return r.hunters.map((n,i)=>n===0?0:ring(n+[1,-1,2][i]*t))
}
const style={sail:'Sail',cellar:'Dive',roof:'Skim roofs',chute:'Shoot chute',hold:'Heave to',shadow:'Follow film'}
const current=r=>jobs[r.num]||r.job
const motion=r=>r.film?.[r.beat%r.film.length]
const films={N:'slip one forward',S:'slip one back',E:'leap two forward',W:'leap two back',F:'cross to the opposite post','.':'wait in safety'}
function course(r){
 const a=[['sail',ring(r.at-1)],['sail',ring(r.at+1)],['hold',r.at]]
 for(const [k,list] of Object.entries(r.d)){
   for(const [x,y] of list){
     if(x===r.at)a.push([k,y])
     if(y===r.at&&k!=='chute')a.push([k,x])
   }
 }
 if(r.film){
   const code=motion(r)
   const shift={E:2,W:-2,F:3,'.':0,N:1,S:-1}[code]
   a.push(['shadow',ring(r.at+shift)])
 }
 return a
}
function forecast(r,k,p){
 const hit=patrol(r,r.beat+1).filter(x=>x===p).length
 const fee=k==='roof'||k==='cellar'||k==='shadow'?0:hit
 const shelter=k==='cellar'?1:0
 const salvage=k==='chute'&&!r.used.includes(r.at)
 const time=r.beat+1, wind=r.wind-1+Number(salvage)
 const hull=Math.min(r.max,r.hull-fee+shelter)
 const ready=r.num===4?(r.hold.length===2&&[1,3,6].includes(p)?r.hold:[]):r.hold.filter(i=>destination(r.cargo[i],time)===p)
 return {time,wind,hull,fee,salvage,ready}
}
function home(c,r){
 if(r.num===4)return settle(c,r)
 const f=c.f,h=f.crease,j=current(r)
 h.run=null
 const first=r.num<jobs.length&&r.num===h.ports.length
 if(first){
   h.ports.push(r.done.slice());c.give('coin',6);c.xp('wild',2);c.log(j.home)
   c.mark('airship'+r.num,j.name)
   if(r.num===2)c.give('spySilk')
 }else if(r.num===3){
   const k=r.job.buyer
   c.give('coin',3+r.done.length)
   f.sides[k].files++
   raise(c,k,1);flare(f)
   c.log(powers[k].rival+' takes delivery under a borrowed name. One office file, one standing and one tension.')
 }else{
   const saved=h.ports[r.num]
   for(const i of r.done)if(!saved.includes(i))saved.push(i)
   c.log('The old pilot puts the course up in the chart room for all to see.')
 }
 if(r.num<3){
   if(r.num===0&&r.done.includes(0)&&!c.done('spy:fruit')){
     c.mark('fruit','Delivered the apple with Gannet’s name on it');c.give('spyPip')
   }
   if(r.num===1&&r.done.includes(0)&&!c.done('spy:officer')){
     c.mark('officer','Delivered an officer in a watch case');f.sides[1].files+=2;c.log('Two Saffron files survive the wet crossing.')
   }
   const best=h.records[r.num]
   if(!best||best>r.beat)h.records[r.num]=r.beat
 }
}
function sail(c,k,p){
 const h=c.f.crease,r=h.run,m=forecast(r,k,p)
 if(m.salvage)r.used.push(r.at)
 r.at=p;r.beat=m.time;r.wind=m.wind;r.hull=m.hull
 c.log(style[k]+' to '+title(p)+'. '+(m.fee?'A grapnel tears '+m.fee+' hole(s) through the sail.':m.salvage?'A full breath of hot air catches the sail.':'No grapnels.'))
 if(r.hull>0){
   r.hold=r.hold.filter(i=>!m.ready.includes(i))
   for(const i of m.ready){r.done.push(i);c.log(r.cargo[i][3])}
   if(r.done.length>=r.goal){home(c,r);return}
   if(r.wind>0)return
 }
 c.log((r.wind<=0?'The wind drops.':'The sail rips open.')+' The ship settles into a crack in the table. Mara pushes the pieces back into place. Start this passage again at the press.')
 h.run=null
}
function contract(f,buyer){
 const other=f.board.flatMap((b,i)=>b.owner===buyer?[]:[i+1])
 const origin=other[0]||1, last=other.at(-1)||5
 const from=[origin,ring(last+1),last]
 return {name:'Post for '+powers[buyer].short,wind:8,start:origin,buyer,
   brief:'Three diplomatic bags. Deliver all three for six coin, a file and one standing with '+powers[buyer].short+'. Raises tension by one. The mail route depends on who holds the drops.',
   cargo:from.map((x,i)=>[x,ring(x+2+i),['Green valise','Coffin','Lead envelope'][i],posts[x-1].card])}
}
function launch(c,num,buyer){
 const f=c.f,h=f.crease,j=num===4?inquest:jobs[num]||contract(f,buyer)
 const film=c.state.flags.chrome?.films?.[h.pilot]?.tapes?.[0]||''
 const hull=3+Number(perk(f,1)||c.trait('sail')>=2)
 h.run={num,job:num>=3?j:null,cargo:j.cargo,goal:num===4?2:num===2?4:3,at:j.start,wind:j.wind+(num===3&&c.wears('spyWing')?2:0),beat:0,max:hull,hull,used:[],hold:[],done:[],d:doors(h.work),film,
    hunters:f.rivals.map(a=>a.benched?0:a.to+1)}
 c.log(j.brief+'\n\nThe patrol lanterns at launch are copies of the real ones on the Night Map. Moving the model afterwards won’t move them. A torn sail can be mended by diving through joined cellars.')
}
const where=(r,i)=>r.done.includes(i)?'home':r.hold.includes(i)?'aboard':String(r.cargo[i][0])
function chart(r){
 if(r.num===4)return 'Eli’s coat · '+where(r,0)+' / Eli’s name · '+where(r,1)+'. With both aboard, first landing decides. 1 · full trust, end Gannet’s double contract and protect Sandglass. 3 · protect cellar pairs, Pots standing and lower tension. 6 · 14 coin and billiard chalk.'
 return r.cargo.map((a,i)=>a[2]+(a[4]?' ×2':'')+' · '+where(r,i)+(r.done.includes(i)?'':' → '+(a[1]||'target'))).join(' / ')
}
export function voyageScene(c){
 const r=c.f.crease.run
 const next=patrol(r,r.beat+1)
 return current(r).name+' · '+title(r.at)+' · sail '+r.hull+'/'+r.max+' · wind '+r.wind+' · hold '+weight(r)+'/2 · delivered '+r.done.length+'/'+r.goal+
   '\n\n'+chart(r)+(r.num===2?'\nTarget for next four moves · '+[1,2,3,4].map(n=>scope(r.beat+n)).join(' → '):'')+
   '\n\nPatrols next move · '+powers.map((a,i)=>a.short+' '+(next[i]||'absent')).join(', ')+'. Lose one sail per patrol on landing. Roofs and dives are safe. Diving mends one sail. Chutes refund one wind on first use.'+
   '\n'+(joins(r.d)||'Flat paper')+(r.film?' · Film '+r.film+' · '+motion(r)+' '+films[motion(r)]+'.':'')+
   '\n\nLoad cargo at its number. Sail either way around 1–6. Delivery on arrival. Beat the wind or try the whole crossing again.'
}
function outcome(c,add){
 const f=c.f,h=f.crease
 if(h.ending)return
 const finish=(id,title,txt,perform)=>{
   add('land'+id,title,{group:'Dispose of the mountain',hint:txt},()=>{h.ending=id;perform();c.mark('land'+id,title)})
 }
 finish('park','Raise a public hill','Permanent. Cool tension by 6. Free visits between the baths and the Last Court.',()=>{
   cool(f,6);c.log('Gannet chooses the spot. They set the mountain down over a debtors’ prison and open a park above the skylights. On Sundays you can climb it from the bathhouse and reach the colonnade at the Last Court.')
 })
 finish('keep','Leave it with the pilots','Permanent. Keep the gun hidden. A trained eagle for mail crossings.',()=>{
   c.give('spyWing')
   c.log('You stow the whole business under the floorboards. In the spring, tiny eagles come up through the drains. A girl with a broken wrist teaches one to carry a message to her brother.')
 })
 finish('sell','Sell the plateau to Saffron','Permanent. 26 coin, +3 standing with Saffron, +4 tension.',()=>{
   raise(c,1,3);flare(f,4);c.give('coin',26)
   c.log('Vale in Yellow signs for a mountain with a slip the colour of a buttercup. A month later you see it going by under a full spread of canvas. The guns are mounted on the tree line.')
 })
}
export function shipping(c,add){
 const f=c.f,h=f.crease,r=h.run
 if(r){
   r.cargo.forEach((a,i)=>{
     if(a[0]!==r.at||r.done.includes(i)||r.hold.includes(i))return
     add('loadShip'+i,'Load '+a[2],{hours:0,disabled:weight(r)+(a[4]||1)>2?'No room in the hold.':'',hint:r.num===4?'Carry both effects to 1, 3 or 6.':'Deliver to '+(a[1]?title(a[1]):'the moving target')+'.'},()=>{
       r.hold.push(i);c.log(a[2]+' aboard. Lash the hatches.')
     })
   })
   for(const [k,p] of course(r)){
     const m=forecast(r,k,p)
     const note=m.hull<=0?' · wreck':m.ready.length?' · deliver':m.fee?' · lose '+m.fee+' sail':''
     add(k+p,style[k]+' · '+title(p)+note,{group:'Airship',hours:0,hint:'Sail '+Math.max(0,m.hull)+' · wind '+m.wind+(m.ready.length&&m.hull>0?' · unload '+m.ready.map(i=>r.cargo[i][2]).join(', '):'')},()=>sail(c,k,p))
   }
   add('beach','Beach the ship',{hours:0,hint:'Cancel this attempt. Keep earlier crossings.'},()=>{h.run=null;c.log('You haul the little boat up the slope of a blotter.')})
   return
 }
 const films=c.state.flags.chrome?.films
 if(films){
   for(const [id,record] of Object.entries(films)){
     const tape=record.tapes[0]
     if(!tape)continue
     const label={fare:'Station',rain:'Rain',dentist:'Kisses',nerve:'Exchange',shadow:'Understudy'}[id]||'Film'
     add('pilot'+id,(id===h.pilot?'Remove ':'Fit ')+label+' · '+tape,{hours:0,group:'Film pilot',hint:'Optional safe move each beat. E/W jumps two, N/S moves one, F moves three, dot waits.'},()=>{
       h.pilot=h.pilot===id?false:id;c.log(h.pilot?'Sid’s fingers settle lightly over the wheel. His hands are transparent.':'The wheel is yours again.')
     })
   }
 }
 if(h.ports.length<3){
   const n=h.ports.length
   add('voyage','Launch · '+jobs[n].name,{hours:1,hint:jobs[n].brief},()=>launch(c,n))
 }else{
   outcome(c,add)
   if(h.ending&&!h.widow)add('inquest','Sail for Gannet · The last pocket',{group:'Airship',disabled:f.people[1].held>=0?'Free Gannet first.':!f.people[1].favour?'Settle Gannet’s bell in the source book at the baths.':!c.done('spy:fruit')?'Revisit the last bushel and deliver Gannet’s apple.':'',hint:inquest.brief},()=>launch(c,4))
   if(h.ending)powers.forEach((p,i)=>add('mail'+i,'Carry mail for '+p.short,{hours:3,group:'Airship',hint:contract(f,i).brief},()=>launch(c,3,i)))
   if(h.ending)h.ports.forEach((port,i)=>{
     const missing=jobs[i].cargo.filter((_,k)=>!port.includes(k)).map(a=>a[2])
     add('sailAgain'+i,'Revisit '+jobs[i].name,{hours:1,group:'Passages',hint:'Best time '+h.records[i]+' beats. '+(missing.length?'Still waiting · '+missing.join(', ')+'.':'Everyone home.')},()=>launch(c,i))
   })
 }
}
