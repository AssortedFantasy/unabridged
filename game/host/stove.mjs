// A separate campaign after the mirror flight. One-based rows and letters
// on screen. A move turns a whole row toward D or a file toward row 3.
const boards=[
 {name:'Lead on the stove',from:['A1','A2','A3'],go:[3,1,2],groups:['Jon','wife','colt'],
   heat:['B2','C3','D1','A2','C1','B3'],turns:11,
   intro:'The soldier on the stove has melted to his knees. As Vine prises him free the plate beneath him turns over. There is a farm on the back of it, a horse and a woman screaming for help. “His name is Jon,” she calls. “He promised to send the cart.”',
   story:'The three disappear into the cold flange at the back of the stove. Around the corner of a rivet you see them embrace. It takes a magnifying glass to see the shaking of the colt’s legs.'},
 {name:'The siege of a spoon',from:['A3','B1','A2','B2'],go:[2,3,1,2],groups:['nurses','guns','guard','beds'],
   heat:['C2','A1','B3','D2','B1','C3','C1'],turns:10,
   intro:'The hospital has taken shelter in a teaspoon. The ward matron gives you a brisk little salute and starts pointing to the places where the silver is too hot for bare feet.',
   story:'Vine puts a piece of linen lint next to the beds. The matron unravels it, working so fast you cannot quite see her hands. The first new bandages go to her own artillery.'},
 {name:'Retreat through the kitchen',from:['B2','A3','A1','C3','B1'],go:[3,1,2,2,1],groups:['Nel','chef','goats','wagons','bell'],
   heat:['D3','C1','A2','C2','B3','D1','B1','A3'],turns:11,
   intro:'A little copy of Nel marches along the lip of a saucepan, determined to have the whole kitchen staff off the hob before she goes. The cooks are having the devil of a time with the goats.',
   story:'The last thing out is a little bronze bell. You put your ear to the flange to hear it. Inside a metal world no bigger than your hand a thousand voices are singing in time to the clink of ladles.'}
]
const idx=(x,y)=>'ABCD'[(x+4)%4]+(1+(y+3)%3)
const col=p=>'ABCD'.indexOf(p[0])
const row=p=>Number(p[1])-1
const grate=(b,t)=>b.heat[t%b.heat.length]
const count=s=>s.cells.filter(Boolean).length
const next=(b,s,k)=>{
 const embers=grate(b,s.turn),out={...s,turn:s.turn+1,cells:s.cells.slice()},msg=[]
 let changed=false
 for(const [i,p] of s.cells.entries()){
  if(!p)continue
  const x=col(p),y=row(p)
  const v=k==='all'?idx(x+1,y):k===p[0]?idx(x,y+1):k===p[1]?idx(x+1,y):k==='pair'+p[1]?idx(x+2,y):p
  const safe=v==='D'+b.go[i]
  if(v!==p||safe){changed=true;msg.push(b.groups[i]+(safe?' safe':' to '+v))}
  out.cells[i]=safe?'':v
 }
 if(k==='all')out.gull=true
 if(k.startsWith('pair'))out.pair=true
 const lost=out.cells.indexOf(embers)
 if(lost>=0){
   if(s.cold){out.cold=false;msg.push('snow spent')}
   else{out.loss='The seam glows red under '+b.groups[lost]+'.';msg.push('scorched')}
 }
 if(!out.loss&&count(out)&&out.turn>=b.turns)out.loss='The cook has come back to light the stove.'
 return {out,changed,msg:msg.join(', ')}
}
const board=f=>boards[f.hob]
export function stoveText(f){
 const b=board(f),s=f.grate
 if(!b)return 'The little army has taken up quarters in a biscuit tin. Someone has whitewashed the hinges and put a chalk line down the middle of the lid.'
 if(!s)return b.intro
 return [b.name+' · move '+(s.turn+1)+'/'+b.turns+' · hot after this move '+grate(b,s.turn)+', next '+grate(b,s.turn+1)+(s.cold?' · one snow cover':''),
   b.groups.map((g,i)=>g+' · '+(s.cells[i]?s.cells[i]+' → D'+b.go[i]:'safe')).join('\n'),
   'Rows run A → B → C → D → A. Files turn 1 → 2 → 3 → 1. A group reaching its own exit gets out before the heat strikes.'].join('\n\n')
}
export function actions(c,add){
 const f=c.f,b=board(f),s=f.grate
 if(!b){
   add('tin','Lift the lid of the tin',{hours:0},()=>{
     c.log('Tiny Nel holds a review of her forces in the lid. The bell has a rope made of a single hair. The little general marches to the edge, tosses a folded cornflake into your palm and stands at attention. You can just make out the words “Ready when you are.”')
   })
   return
 }
 const begin=()=>{
   f.grate={turn:0,cells:b.from.slice(),cold:c.done('banner:fall'),gull:false,pair:false}
   c.log('Vine lights a match. You have until the flame reaches her fingers. If anything goes wrong she can lend you the same moment again.')
 }
 if(!s)return add('stove','Turn the hotplate · '+b.name,{hours:0,hint:'Plan a retreat. Each twist moves a whole row or file.'},begin)
 const ops=[...'123ABCD']
 if(c.done('banner:bird')&&!s.gull)ops.push('all')
 if(c.done('banner:pair')&&!s.pair)ops.push('pair1','pair2','pair3')
 for(const k of ops){
   const {out,changed,msg}=next(b,s,k)
   if(!changed)continue
   const help=k.length>1
   const label=k==='all'?'Fan every row with the gull':help?'Haul row '+k.at(-1)+' two places':Number(k)?'Slide row '+k+' right':'Turn file '+k+' down'
   add('grate'+k,label,{group:help?'Allies · once each':'Hotplate',hours:0,hint:msg+'. '+(out.loss?'Resets the attempt.':!count(out)?'Complete the rescue.':'')},()=>{
     if(out.loss){f.grate=null;c.log(out.loss+' Vine snuffs the match and the moment returns.')}
     else if(!count(out)){
       f.grate=null;f.hob++;c.xp('craft',2);c.log(b.story)
       if(f.hob===3){
         c.mark('pewter','Brought the kitchen army home')
         c.give('hostTin')
         c.log('The kitchen army will serve in the lid of its biscuit tin. '+(f.end||f.won?'Show the tin to the armies at the Windward Steps.':'Recruit them under Companies or show the tin to the armies at the Windward Steps.'))
       }
     }else{f.grate=out;c.log(msg+'.')}
   })
 }
 add('stove','Rewind the match',{hours:0,hint:'Reset just this hotplate.'},begin)
}
export const item={name:'Tin of soldiers',desc:'An army on a bed of wax paper. Recruit the Kitchen Guard at the king’s muster. They also march at the Windward Steps.',tags:'metal toy',slot:'offhand',traits:{guard:2,craft:1}}
