// Third dimension of Oyster Street. All birds fly in one stairwell. Their
// moves resolve in three passes. The itinerary follows a letter across swaps.
import {bells,moves,signal,lofts} from './flight.mjs'
import {homeBirds} from './loft.mjs'

export const stepNames=['cellar','hall','shop','kiln','roof']
export const start=(s,route)=>({h:Array.from(s,Number),bag:[0,1,2],left:route.slice()})
const destination=(x)=>x?Array.from(x,h=>stepNames[h]).join('→'):'signed'
export function stroke(p,team,i){
  const m=team.map(b=>b.song[i]),left=p.left.slice(),bag=p.bag.slice()
  const h=p.h.map((v,j)=>Math.min(4,Math.max(0,v+Number(m[j]==='U')-Number(m[j]==='D'))))
  const swaps=[]
  for(const j of [0,1,2])if(m[j]==='W'){
    const k=h.findIndex((x,a)=>x===h[j]&&a!==j)
    if(k>=0){const v=bag[j];bag[j]=bag[k];bag[k]=v;swaps.push([j,k])}
  }
  const signed=[]
  for(const j of [0,1,2])if(m[j]==='S'&&left[bag[j]][0]===String(h[j])){
    signed.push(bag[j]);left[bag[j]]=left[bag[j]].slice(1)
  }
  return {h,bag,left,swaps,signed}
}
export const won=p=>p.left.every(x=>!x)

const mails=[
  ['Three notes in a ring','222',['3','2','1'],4,'02',['Ma','Dad','Onion'],
   'The band opens down the side. Three scraps of paper fall out. On one a small boy has drawn five floors of a house and a pigeon twice its size. “Don’t ring for us downstairs. Ring the way you do in a race.”',
   'All three scraps come back smelling of hot linseed. An address has been added in a practised school hand. “The Stair, between twelve and one. Mind the low lintel.” There is such a door under the spare basket.'],
  ['At the school hatch','222',['1','2','4'],8,'011120',['Peas','Water','Steam'],
   'The school dinner comes to four hundred bowls. Four hundred and ten come back empty. Moss would like to know if he is going mad. Sign for the peas, the water and the steam.',
   'A cook in a torn blue dress pushes the trap open. “We always sent ten back to show you the children were well.” In the kitchen ten long-legged women are eating peas. One has the same missing front tooth as Moss. She calls him Little Brother.'],
  ['An annuity','420',['0','1','3'],8,'111220',['Key','Cash','Book'],
   'Kett pays sixpence a week into an annuity for his wife. All her wages come back to him as interest. Trace the money to the last three tills.',
   'In the big chair at the head of the table sits a very small woman on a stack of books. “Ten years a widow and my husband still cashing my cheques,” she says. “I’m Tully.” She shows you the death notice. It has the right name and the wrong husband.'],
  ['The white drove','114',['34','0','21'],7,'00202',['Mud','Shell','Chalk'],
   'A farm girl has found a calf under the bed. She was born here. It takes quite a long time to explain what a calf is. Send samples of the bedding to the kiln, the cellar and the shop.',
   'Three identifications come back. The hoofprints are white with chalk, the floor is made of oyster shells and the mud is all the way from Cross Sticks Stock Farm. The lane to the valley still runs under every bed in the Stair.'],
  ['Rent night','320',['02','4','1'],10,'12203302',['Receipt','Stair','Lock'],
   'Once a month somebody comes upstairs to collect the rent. Somebody else goes downstairs to pay it. They meet on a landing neither of them can find afterwards. Pin a note to each coat and a third to the door.',
   'At the appointed hour the collector and the tenant both open the same purse. Tully knows the purse. Moss knows the woman. When she turns round you can see that she is one of the older schoolgirls. “If we paid that rent to anybody else,” she says, “we’d disappear.”'],
  ['The roll of doors','301',['00','34','12'],11,'311202112',['Below','Above','Here'],
   'Everybody has a name on the roll except the people living here. To enter the building they called themselves one household. To stay, they took turns being the same woman. Get her signature twice on each lease.',
   'One by one they sign their real names. Moss takes his sister’s hand and starts to say something. She moves his hand to the top of her head. She is measuring them against one another, to see who won.'],
  ['The long table','144',['04','01','32'],12,'1200002012',['Foot','Head','Seat'],
   'The long table used to stand in a clearing by a chalk stream. Now it goes through the walls of five dining rooms. To measure it for the feast, pass a tape from hand to hand all the way round.',
   'One end of the table comes down in the Eel and Abacus. The other comes up through the tiles of the race roof. You can see the length of it through a hole in the kitchen wall. Everybody has a place.'],
  ['Twenty-four chairs','032',['34','03','12'],15,'0210002021112',['Leg','Back','Seat'],
   'Twenty-four people are coming to supper who have never been called by their own names at a public table. Fetch the pieces of their chairs.',
   'Tully reads the names out in a clear carrying voice. Twenty-four women stand up. Twenty-four clients of the Sunday kettle move over and let them sit down. All down the table the season’s betting begins.']
].map(([name,base,stops,limit,example,letters,intro,end])=>({name,base,stops,limit,example,letters,intro,end}))
export const stairInit=()=>({post:null,delivered:[],opened:false,party:[0,1,2],visitors:false,oven:'',annuity:'',drove:'',votes:'',seat:null})
const itinerary=(f,m)=>m.letters.map((x,i)=>x+' '+destination(m.stops[i])).join(' · ')

export function manifest(f){
  const all=homeBirds(f)
  return f.party.map(i=>i===6?lofts[9]:all[i])
}

const done=(f,i)=>f.delivered.includes(i)
const readout=(m,a,p)=>a.map((b,i)=>b.name+' at '+stepNames[p.h[i]]+' · '+m.letters[p.bag[i]]+' '+destination(p.left[p.bag[i]])).join('\n')
const show=(m,a,p,i)=>{
  const v=stroke(p,a,i)
  return a.map((b,j)=>b.name+' '+moves[b.song[i]]+' to '+stepNames[v.h[j]]).join(' · ')+
    (v.swaps.length?' · '+v.swaps.map(([j,k])=>a[j].name+' ↔ '+a[k].name).join(', '):'')+
    (v.signed.length?' · signed '+v.signed.map(x=>m.letters[x]).join(', '):'')
}
function replay(m,team,s){
  let p=start(m.base,m.stops)
  for(const i of s)p=stroke(p,team,i)
  return p
}
const tutorial='Five floors from cellar to roof. First rise and dive one floor. Then each wheel trades letters with the first other bird there, even if empty. Finally sprint signs the next stop on that floor. You can repeat bells freely. Finish every route before the shutters close.'
export function stairScene(c){
  const f=c.f,r=f.post
  if(!r)return ['Relay team · '+manifest(f).map(b=>b.name).join(', ')+'. '+f.delivered.length+'/'+mails.length+' runs delivered.',
    f.visitors?'Choose three at the union loft first if you want to rear new messengers. Swap a seat below to change its occupant.':'',
    done(f,1)&&done(f,2)&&done(f,3)?'School · '+(f.oven||'waiting')+' · Tully · '+(f.annuity||'waiting')+' · Drove · '+(f.drove||'waiting')+'.':'',
    f.votes?'The Stair is '+f.votes+'.':''].filter(Boolean).join('\n\n')
  const m=mails[r.k]
  return [m.name+' · '+(r.limit-r.s.length)+' bells left. Cellar – hall – shop – kiln – roof.',
    readout(m,r.team,r.p),
    r.s?'Rung · '+signal(r.s):'',r.s.length===r.limit?'The shutters are closed. Take back a call or try again.':'',
    r.help?tutorial:'',r.trace?'School solution on Thimble, Pepper and Cuff · '+signal(m.example):''].filter(Boolean).join('\n\n')
}
const extra=c=>Number(Boolean(c.state.bag.letterBook))+Number(Boolean(c.state.bag.ranchDrove))+(c.done('derby:inside')?3:0)
function startPost(c,i){
  const f=c.f,m=mails[i],team=manifest(f).map(b=>({name:b.name,song:b.song}))
  f.post={k:i,team,limit:m.limit+extra(c),p:start(m.base,m.stops),s:'',help:i===0,trace:false}
  c.log(m.intro+'\n\n'+itinerary(f,m)+'.')
}
function finish(c){
  const f=c.f,r=f.post,m=mails[r.k]
  c.log(m.end)
  f.post=null
  if(done(f,r.k))return
  f.delivered.push(r.k);c.xp('lore',1)
  if(r.k===0){
    f.opened=true;c.mark('opened','Found a thirteenth stair in Twelve Towers')
    c.give('derbyRing')
    c.log('Onion flies in after you. A pair of white chicks appears at her feet. She will come to the union loft now, to teach.')
  }
  if(r.k===3)c.give('derbyShell')
  if(r.k===5){
    c.mark('roll','Learned the true names of the tenants')
    c.give('derbyTapes')
  }
  if(r.k===7){
    c.mark('supper','Found twenty-four seats at the Eel and Abacus')
    c.give('coin',18);c.give('derbyChair')
    c.log('On your chair, carved in the back, the name you gave Moss. Eighteen coin in the cushion and a stool for your travels.')
  }
}
const instruct=(c,add)=>{
  const f=c.f,r=f.post,m=mails[r.k]
  if(r.s.length<r.limit)bells.forEach((bell,i)=>{
    const p=stroke(r.p,r.team,i)
    add('chime'+i,bell+(won(p)?' · finish':''),{hours:0,group:'Bell relay',hint:show(m,r.team,r.p,i)},()=>{
      c.log(show(m,r.team,r.p,i)+'.')
      r.p=p;r.s+=i
      if(won(p))finish(c)
    })
  })
  if(r.s){
    add('erase','Take back one call',{hours:0,group:'Relay'},()=>{
      r.s=r.s.slice(0,-1);r.p=replay(m,r.team,r.s);c.log('One stroke back on the slate.')
    })
    add('again','Try from the start',{hours:0,group:'Relay'},()=>{
      r.s='';r.p=start(m.base,m.stops);c.log('The birds take their places again.')
    })
  }
  add('teachpost',r.help?'Put away the rules':'Read relay rules',{hours:0,group:'Relay'},()=>{r.help=!r.help})
  if(!r.trace)add('answer','Ask for the school solution',{hours:0,group:'Relay',hint:'Show the exact calls for the original three birds.'},()=>{r.trace=true})
  add('quitpost','Leave this relay',{hours:0,group:'Relay',hint:'Leave all three letters for next time.'},()=>{
    f.post=null;c.log('The girl with the blue ribbon comes to collect the bag.')
  })
}
function change(c,add){
  const f=c.f,all=homeBirds(f)
  if(f.opened)all[6]=lofts[9]
  if(f.seat!=null){
    all.forEach((b,j)=>{
      if(!b||f.party.includes(j))return
      add('flier'+j,'Fly '+b.name,{hours:0,group:'Change team',hint:Array.from(b.song,x=>moves[x]).join(', ')},()=>{
        f.party[f.seat]=j;f.seat=null;c.log(b.name+' settles in.')
      })
    })
    add('keeppost','Keep this team',{hours:0,group:'Change team'},()=>{f.seat=null})
    return
  }
  manifest(f).forEach((b,i)=>add('seat'+i,'Change '+b.name,{hours:0,group:'Change team',hint:Array.from(b.song,x=>moves[x]).join(', ')},()=>{f.seat=i}))
  add('regular','Restore the school team',{hours:0,group:'Change team',hint:'Thimble, Pepper, Cuff.'},()=>{
    f.party=[0,1,2];c.log('The original three settle on the rail in school order.')
  })
  add('closeparty','Finish choosing',{hours:0,group:'Change team'},()=>{f.visitors=false})
}

function household(c,add){
  const f=c.f
  if(done(f,1)&&!f.oven){
    add('cook','Offer the cooks a share in the loft',{group:'Ten bowls',hint:'Permanent. Bread for every two completed starts, beginning with the next.'},()=>{
      f.oven='loft shares';f.breadAt=f.starts+1
      c.log('The older sister is called Madge. She teaches her brother how to score a loaf so it tears into ten. He has been doing it another way all his life. “Begin again,” she tells him.')
    })
    add('mill','Put the ovens at the school',{group:'Ten bowls',hint:'Permanent. Raise chicks in one hour or substitute Black oats or a Brown egg from Cross Sticks for bread.'},()=>{
      f.oven='school kitchen'
      c.log('Madge hands the boy a peeler. Ten women and one almost bald little brother stay up all night peeling roots. There will be room beside the flue for three dozen nests.')
    })
  }
  if(done(f,2)&&!f.annuity){
    add('partners','Seat Tully at the window',{group:'Old partners',hint:'Permanent. A third slip at the kettle. Kett retires upstairs.'},()=>{
      f.annuity='in business'
      c.log('The old man makes his way upstairs with two cups of tea. He doesn’t come down for a week. A note on the blind says “under entirely new management, all liabilities honoured.”')
    })
    add('apart','Carry Tully’s letter of separation',{group:'Old partners',hint:'Permanent. She opens a rival shop offering full average prices for live slips.'},()=>{
      f.annuity='two shops'
      c.log('“Are you going to be all right?” asks Kett. He looks quite appalled when you give him the address of the shop. He can see her from his window. He sends over his best chair.')
    })
  }
  if(done(f,3)&&!f.drove){
    add('stock','Put a little gate under every bed',{group:'Missing calf',hint:'Permanent. Open a two-hour shell lane to Cross Sticks Stock Farm when present, and lend its drovers gates.'},()=>{
      f.drove='bed gates';c.mark('lane','Opened the shell lane to the chalk valley')
      c.log('Moss tries the first gate with a broom. The broom comes back smelling of cow. A dozen small feet go through the gate. The next morning there is chalk all over the roofs.')
    })
    add('market','Make a roof pasture of the school',{group:'Missing calf',hint:'Permanent. Graze a city herd for milk at the Stair when Cross Sticks is present, or cooking salt. Lend the drovers a nurse cow.'},()=>{
      f.drove='green roof';c.mark('pasture','Put cattle on the roofs of Twelve Towers')
      c.log('Madge lifts the calf up the last flight of steps herself. Moss steps off the roof and stands on a sudden expanse of wet spring grass. Seven more calves follow him out.')
    })
  }
  if(f.drove==='bed gates'&&c.state.flags.ranch)add('lane','Follow the shell lane to Cross Sticks',{group:'Drove',hours:2},()=>{
    c.move('ranchYard');c.log('A white road under the beds. The cows have been up well before you.')
  })
  if(f.drove==='green roof'&&f.milkAt!==c.day)add('milking','Milk the roof herd',{group:'Drove',hint:c.items.ranchMilk?'Two pails of milk today.':'Two measures of salt from the lick today.'},()=>{
    f.milkAt=c.day;c.give(c.items.ranchMilk?'ranchMilk':'salt',2);c.log('The cow stands perfectly still. The milk runs a little uphill.')
  })
  if(done(f,5)&&!f.votes){
    add('privacy','Keep the latch inside',{group:'Who holds the key?',hint:'Permanent. Keep the Stair private. Each relay gets three extra bells. Free home training with any guest.'},()=>{
      f.votes='a tenants’ house';c.mark('inside','Kept the key inside the Stair')
      c.log('“Write us in the roll as a household,” says Madge. “For the name, put what you always put. For the number of people who live there, we’ll send word.” In the small hours, every pigeon in the city comes in to eat from her hand.')
    })
    add('public','Open the landings for races',{group:'Who holds the key?',hint:'Permanent. A public grandstand. Earn two more coin on every racing win and open the Stair to spectators.'},()=>{
      f.votes='a public grandstand';c.mark('grandstand','Put the long benches out on Oyster Street')
      c.log('Every tenant gets a chair. The rest pay a penny to sit on a plank or stand for nothing at the back. Tully is at the door, counting very slowly so you can fit twice as many in.')
    })
  }
}
export function stair(c,add){
  const f=c.f
  if(f.post)return instruct(c,add)
  if(f.visitors)return change(c,add)
  const open=f.opened?(done(f,5)?f.votes?done(f,6)?[7]:[6]:[]:done(f,4)?[5]:f.oven&&f.annuity&&f.drove?[4]:[1,2,3]):[0]
  for(const k of open)if(!done(f,k)){
    const m=mails[k]
    add('post'+k,m.name,{group:'Bell relay',hint:(m.limit+extra(c))+' calls. '+itinerary(f,m)+'.'},()=>startPost(c,k))
  }
  if(f.opened)add('party','Choose the three messengers',{hours:0,group:'Bell relay',hint:'Choose home birds or Onion. Raising a replacement at the loft changes that seat too.'},()=>{f.visitors=true})
  household(c,add)
}



