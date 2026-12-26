// All tenant actions happen in the shared pantry. Only hub travel consults
// addresses. Tenants never interrupt a visit to another adventure.
const dead=[
 ['Aven, night porter','under','The Lantern Sea','Aven has put his boots on the wrong feet. On the backs there are marks where a dark tide ran into them and out again. “I left a little lamp burning somewhere. I can’t get off to sleep with it there.”','Between the first and second breakers is a tiny glow under a transparent stone. Aven kneels and puts out his lamp. He takes the wick with him. “For a new suit of clothes,” he explains, and you see that he’s made of smoke.'],
 ['Pearl, wine thief','vine','the Red Cantons','“I ought to have put something back.” Pearl has a doll’s barrel under her arm. You can smell the warm grapes on her breath. “My daughter paid for the wine with her good name.”','A brass tap at the end of a long row of vines. Pearl fits the barrel to it. A drop goes in, followed by another, and from up the hill comes the loud astonished sound of a woman tasting wine from an empty cup.'],
 ['The small god of windows','glass','the Glass Marches','A crack in a pane has got up on its hind legs and followed Dot about the pantry all day. When she asks what it wants it pretends to be a whole forest.','You put the crack against a tall tree of glass. Other cracks race up to it from all over the wood. The whole forest rings with the noise of greetings.']
]
const flavors={
 hallHill:['goat milk',0,1],coast:['brine',-1,2],still:['late apples',2,0],court:['black pepper',0,2],high:['snow',-2,0],
 vine:['grape skins',3,-1],sky:['high yeast',2,-2],glass:['green nuts',1,1],under:['lamp moss',-1,3],royalPool:['swan sugar',3,1]
}
const dishes=[
 ['Thunder crust',3,1,'hallCrust','Breaks with a clap just loud enough to clear the crows out of the fields.'],
 ['Butter moon',1,4,'hallMoon','It rises high and white. In the middle is a hole shaped like the mark of a thumb.'],
 ['Sinner’s slice',5,0,'hallSlice','Very light bread. For some time after eating a piece you will find you can forgive almost anyone.']
]
// Dial read in the sky at each site. Drum sends along the line Dr → P → W.
// Straight legs only. A right angle sends a signal out onto the open moor.
const points={
 hallHill:[0,0],coast:[1,1],still:[2,1],court:[3,1],high:[1,2],vine:[3,2],sky:[1,3],glass:[2,3],under:[3,3],royalPool:[2,2]
}

const roads=['West pasture','Cloud pen','The bottom of the lake']
const doneDots=f=>(f.buried||[]).length===3
const menus=['Dot’s people','Lulu’s oven','The bull tower']
export function roomText(c,i){
 const f=c.f
 if(i===0){
   if(doneDots(f))return 'Dot’s three little graves are in order. A fourth cross, with nothing on it at all, marks the way back for visitors.'
   return 'Dot has three passengers in her pocket churchyard. Take one cross at a time to the place the dead miss most. '+(f.passenger>=0?'Carry '+dead[f.passenger][0]+' to '+dead[f.passenger][2]+'.':'Choose a cross.')+'\nResting · '+(f.buried||[]).length+'/3.'
 }
 if(i===1){
   const [taste,r,s]=flavors[f.posts[1]]
   return 'Lulu left a pan of greens steaming for a century. She’s going to give up boiling things for good. Fold in local flavours to hit a recipe exactly. Up to three different places per loaf.\n\nRise '+(f.dough?.r??0)+' · salt '+(f.dough?.s??0)+' · '+(f.dough?.ids||[]).map(k=>flavors[k][0]).join(', ')+'\nHere · '+taste+' ('+r+' rise, '+s+' salt)\n'+dishes.map(([name,a,b],j)=>name+' · '+a+' / '+b+(f.bakes?.includes(j)?' ✓':'')).join('\n')
 }
 const t=signal(f)
 return 'The white bull from Noon has wandered off with the rest of the herd. Its rider has a speaking trumpet. Send a call from Drum through Peck to Wick. Put all three at numbered addresses in an L. Each leg runs along a row or column.\n\nDrum → Peck → Wick · '+f.posts.slice().reverse().map(k=>points[k].join(',')).join(' → ')+'\n'+(t<0?'No clear angle.':'Carries to '+roads[t]+'.')+'\n'+roads.map((n,j)=>n+' · '+['two short legs','one short, one long','two long legs'][j]+(f.calls?.includes(j)?' ✓':'')).join('\n')+'\nA short leg spans one, a long leg two. Read the chart before moving.'
}
function signal(f){
 const [a,b,d]=f.posts.map(k=>points[k])
 if(!a[0]||!b[0]||!d[0])return -1
 const x=a[0]-b[0],y=a[1]-b[1],i=d[0]-b[0],j=d[1]-b[1]
 if(!((x===0&&j===0)||(y===0&&i===0)))return -1
 return Math.abs(x)+Math.abs(y)+Math.abs(i)+Math.abs(j)-2
}
function bury(c,add,group){
 const f=c.f
 if(doneDots(f)){
   if(f.posts[0]!=='still')add('crossing','Pass through the blank grave',{group,hours:0,hint:'One way to Stillwater.'},()=>{c.move('still');c.log('Dot opens the grave like a little gate. You smell pears on the other side.')})
   return
 }
 if(!(f.passenger>=0)){
   dead.forEach(([who,,,text],i)=>{
     if(!f.buried?.includes(i))add('cross'+i,'Lift the cross for '+who,{group,hours:0,hint:'Destination · '+dead[i][2]+'.'},()=>{
       f.passenger=i;c.log(text)
     })
   })
   return
 }
 const i=f.passenger,[who,id,name,,text]=dead[i]
 add('settleGhost','Give '+who+' rest',{group,disabled:f.posts[0]!==id?'Move Wick to '+name+'.':''},()=>{
   f.passenger=-1;(f.buried??=[]).push(i);c.log(text);c.xp('heart',1)
   if(doneDots(f)){c.give('gem');c.mark('crosses','Emptied Dot’s walking churchyard');c.log('Dot sets a fourth cross up by the pantry door. “Anyone may go through that one. It comes out by the water.”')}
 })
 add('unloadCross','Return the cross to Dot',{hours:0,group},()=>{f.passenger=-1;c.log('Dot puts it back in the row.')})
}
function bake(c,add,group){
 const f=c.f,k=f.posts[1],[taste,r,s]=flavors[k],d=f.dough||{ids:[],r:0,s:0}
 if(!d.ids.includes(k)&&d.ids.length<3)add('fold','Fold in '+taste,{group,hint:'Rise '+(d.r+r)+', salt '+(d.s+s)+'.'},()=>{
   f.dough={ids:[...d.ids,k],r:d.r+r,s:d.s+s};c.log('Lulu shows you how to turn a corner over and push with the heel of your hand. A little bubble breaks.')
 })
 add('flavors','Read the flavour chart',{group,hours:0},()=>c.log(Object.entries(flavors).filter(([id])=>id!=='royalPool'||f.roost&&c.items.royalLoop).map(([id,[name,a,b]])=>c.place(id).name+' · '+name+' · '+a+' rise, '+b+' salt').join('\n')))
 dishes.forEach(([name,a,b,item,text],j)=>{
   if(a!==d.r||b!==d.s)return
   add('bake'+j,'Bake '+name,{group,hint:'Get two. Eat them at Button Hill or in the pantry.'},()=>{
     f.dough=null;c.give(item,2);c.log(text)
     if(!f.bakes?.includes(j)){
       (f.bakes??=[]).push(j);c.xp('craft',1)
       if(f.bakes.length===3){c.mark('master','Taught Lulu three kinds of bread');c.give('coin',12);c.log('The whole surface of the long table is one unbroken field of little loaves. Lulu sits down with her mother at the end nearest the window. She has bought a box of matches specially to burn the boiled greens.')}
     }
   })
 })
 if(d.ids.length)add('scrape','Scrape the bowl clean',{group,hours:0},()=>{f.dough=null;c.log('A flock of little black birds comes for the scrapings.')})
}
function tower(c,add,group){
 const f=c.f,t=signal(f)
 add('mapHerd','Read the tower chart',{group,hours:0},()=>c.log(Object.entries(points).filter(([id])=>id!=='hallHill'&&(id!=='royalPool'||f.roost&&c.items.royalLoop)).map(([id,p])=>p.join(',')+' · '+c.place(id).name).join('\n')))
 if(t>=0&&!f.calls?.includes(t))add('cry'+t,'Call to '+roads[t],{group,hint:'Bring one part of the herd home.'},()=>{
   (f.calls??=[]).push(t);c.xp('wild',1)
   c.log(['Little rust red cows come prancing over the stile. Each has a white streak across the back where a wall once rested.','Something big and woolly comes down in the rain. The thunder dies away. The woman from Noon is laughing so hard she can scarcely hold the great ears far enough apart to see its face.','You watch a white horn scribe an exact circle on the water. A huge beast walks straight up the bank under it, covered in little brown snails.'][t])
   if(f.calls.length===3){c.give('hallBull');c.mark('bull','Called home the long lost herd of Noon');c.log('All the cows come up to the white bull in single file and lick the mud off its face. The rider hands over her lead rope. “He won’t go far without them now.”')}
 })
}
export function business(c,add,i){
 ;[bury,bake,tower][i](c,add,menus[i])
}
export function lunch(c,add){
 const group='Lulu’s oven'
 for(const [name,,,id] of dishes)if(c.has(id))add('eat'+id,'Eat '+name,{group,cost:{[id]:1},hours:0,hint:{hallCrust:'Restore 8 health.',hallMoon:'Restore all health.',hallSlice:'Get a loaf and a herb.'}[id]},()=>{
   if(id==='hallSlice'){c.give('bread');c.give('herb')}
   else c.heal(id==='hallCrust'?8:c.maxHp)
   c.log('It is still warm in the middle.')
 })
}
