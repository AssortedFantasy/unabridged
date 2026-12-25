import {coins,option,first,wage,roadWeather,remember} from './common.mjs'

// Each board is eight chalk marks. Lay out cuts before making them.
// A chair, path, berth or window built here survives all the later years.
const orders={
  path:['Level the path to the yard',[6,5,4,4,3,2],'A clear way out for Mara. One more family afternoon every week.','Mara takes the chair over the threshold, stops on the far side and runs it back over again. “Take a bit off that corner by the jamb. Feel how it catches? There.” She comes and goes half the morning. At dinner you find that she has gone out and had hers somewhere down river.'],
  sash:['Fit a second sash',[7,6,4,3,2,1],'Save one fire every week.','Tod has breathed a long line across the glass. Inside the mist he’s written his name in capitals, backwards. “For anybody coming in I’ve got it the right way round.” The wind no longer pulls at your ankles in the morning.'],
  bench:['Build a low sail bench',[6,6,5,3,2,2],'From the third week, another family afternoon. Improve earnings from nets.','She tries the foot of the bench with both wheels at once. They fit. You move the spool two fingers to the left and the knife a hand’s breadth along the top and there it is, everything she needs without once getting up. The first order is for a sail as big as the whole yard.'],
  strake:['Shape the two boat boards',[7,5,5,3,2,1,1],'Finish the repairs with Bess at Orr Ferry.','A sound like a pistol shot as the first one takes the curve. The second slips into place under the shoulder of the boat with almost no trouble at all. You smell something warm and rich in the old wood. The tar Arn used, boiled up with a little bit of onion peel in it for colour.'],
  grStool:['Make two stools',[5,5,4,4,3,3],'Deliver to the Cloth Market. Six per stool.','You sit on one to cut the last chip off the other. There’s a place in the wood exactly like an eye where the grain has gone round an old wound.'],
  grBoat:['Cut a painted punt',[6,4,4,3,3,2,1],'A boat on wheels. For Tod or a buyer at Orr Ferry. Nine from a buyer.','You get it to run true by putting an old button behind one wheel. It has a wet line of green on its side as far up as the rail. Half the children in the street follow you for a trial on the stones.'],
  grBench:['Make a settle for the Three Lamps',[7,6,5,3,2,1],'Sixteen on delivery at High Drovers’ Road.','The back has a line of shallow waves along it. It looks a decent piece of furniture by the time you have rubbed the last piece down. The walk down to the village with it will be tiresome.']
}
const tag=k=>k.startsWith('gr')
const bits=p=>p.need.map((x,i)=>p.taken.includes(i)?'×':x).join('  ')
function blanks(p){
  const b=[...p.blanks]
  for(const [j,i] of p.chalk)b[j]-=p.need[i]
  return b
}
function skip(c,k){
  const {f}=c
  return !tag(k)&&f.projects[k]||k==='strake'&&f.boat!=='keep'||k==='grBench'&&!(f.word||f.delivered||c.rank('craft')>=2)
}
export function workScene(c) {
  const {f}=c,p=f.planSaw
  if(!f.started)return 'A girl at Penny Stairs is trying to lift a board on her own.'
  if(!p)return 'Stock for the trestles · '+f.stock.length+'/6 boards.'+
    (f.stock.length?' Lengths '+f.stock.join(', ')+'.':'')+
    ' Use three per order. Paid jobs and personal kit here are yours. Choose a shift for ready money.'+
    (f.boat==='keep'&&!f.launched?(f.projects.strake?'\nThe boards are ready for Bess at Orr Ferry.':'\nCut the two boat boards to get Bess back to work.'):'')
  const left=blanks(p)
  return orders[p.id][0]+' · '+(p.need.length-p.taken.length)+' pieces left\nLengths  '+bits(p)+'\n'+left.map((x,i)=>(i===p.now?'→ ':'')+'Board '+(i+1)+' · '+x+' left of '+p.blanks[i]).join('\n')+
    '\n\nChoose a board, then mark lengths against it. Undo any mark before sawing. Nothing is cut until all pieces fit.'
}

function bench(c,add){
  const {f}=c,p=f.planSaw
  const left=blanks(p)
  if(p.taken.length===p.need.length){
    const id=p.id,wood=left.reduce((a,b)=>a+b,0)
    const saw=c.wears('grSaw')?1:0
    add('cut','Saw and assemble',{group:'On the trestles',hours:Math.max(1,6-wage(c)-saw),hint:orders[id][2]+(wood>=2?' Use the offcuts for one fire.':'')},()=>{
      c.log(orders[id][3])
      if(wood>=2&&!f.finished)f.week.fire++
      if(tag(id))c.give(id,id==='grStool'?2:1)
      else {
        f.projects[id]=true
        if(id==='path') {
          c.mark('path','A way through to the yard')
          remember(c,'Mara came and went the whole morning.')
        }
        if(id==='bench')remember(c,'All the tools in reach of the chair.')
      }
      c.xp('craft',tag(id)?1:2)
      if(!f.cutOnce) {
        f.cutOnce=true;c.give('grRule')
        c.log('She has put her old folding rule out on the bench for you. You can set an extra mark on each new board with this rule equipped.')
      }
      delete f.planSaw
    })
  } else {
    for(const [j,x] of left.entries())if(j!==p.now&&x>0)add('board'+j,'Board '+(j+1)+' · '+x+' left',{group:'Use another board',hours:0},()=>{
      p.now=j;c.log('You put a thumb against the line on board '+(j+1)+'.')
    })
    const lengths=new Set()
    for(const [i,n] of p.need.entries()){
      if(p.taken.includes(i)||lengths.has(n))continue
      lengths.add(n)
      add('mark'+n,'Mark '+n+' on board '+(p.now+1),{group:'Mark a length',hours:0,disabled:n>left[p.now]?'Too long on this board.':''},()=>{
        p.taken.push(i);p.chalk.push([p.now,i])
        const remains=blanks(p)
        if(remains[p.now]===0&&remains.some(x=>x>0))p.now=remains.findIndex(x=>x>0)
        c.log('A little white line. '+(p.taken.length===p.need.length?'Everything fits. You can take up the saw.':'You count the spaces left.'))
      })
    }
    if(!p.extra&&(c.rank('craft')>=2||c.trait('focus')>=2||c.done('guild:roof')))add('splice','Splice on a short end',{group:'On the trestles',hint:'Once per plan. Add two to this board.'},()=>{
      p.blanks[p.now]+=2;p.extra=true;c.log('You make the narrow joint in a place that will be hidden under the rail. It costs you a little skin off the back of a knuckle to get the fit you want.')
    })
  }
  if(p.chalk.length)add('rub','Rub out the last mark',{group:'On the trestles',hours:0},()=>{
    p.taken.pop();p.now=p.chalk.pop()[0]
    c.log('You set a wet thumb on the chalk and bring it away again.')
  })
  add('clear','Put the boards back',{group:'On the trestles',hours:0,hint:'Cancel the plan. Return the original stock.'},()=>{
    f.stock.unshift(...p.raw);delete f.planSaw
    c.log('You put an old tarpaulin over the lot until you’re ready to come back to it.')
  })
}
export function workshop(c,add) {
  const {f}=c
  if(!f.started)return
  if(f.planSaw)return bench(c,add)
  const jobs=option(c,add,'Stock and tools')
  jobs('planHelp','Ask Mara to mark out an example','“Take the six first and give it a mate of two. Then you’ve a five and a three together, and the two fours last. That will make you a path on a plain lot of stock. You’ll get more play if you put on my old folding rule. There’s a nice trick of turning up another thumb’s width at the ends.”\n\nLay out a job for free. Return the boards or rub off marks until it fits. A mark is an allowance for a cut as well as a length of wood.')
  if(f.stock.length<=3) {
    jobs('stock','Pull old nails for stock','You can see why nobody wants the job. It takes a great deal of time to get a nail out of good wood without spoiling either. You have three pieces as straight and hard as you could wish when you’re done.',{repeat:true,hours:c.trait('might')||c.rank('craft')>=2?3:5,hint:'Earn three ordinary boards by labour.'},()=>f.stock.push(8,8,8))
    const wood=first(c,['wood','hardwood','timber']).filter(k=>!c.item(k).tags.includes('furnishing')&&k!=='grBoat')
    if(wood.length>3)jobs('other','Look through other wood','You thumb the ends, looking for the one that will split straight.',{repeat:true},()=>f.woodPage=((f.woodPage||0)+1)%Math.ceil(wood.length/3))
    const i=wood.length?3*((f.woodPage||0)%Math.ceil(wood.length/3)):0
    for(const k of wood.slice(i,i+3)){
      const n=c.item(k).tags.includes('hardwood')?10:8
      jobs('batch'+k,'Saw '+c.item(k).name,'You keep an even pace until the pieces fall apart on the trestles. A little boy from next door is waiting for a handful of clean sawdust for his rabbits.',{cost:{[k]:1},repeat:true,hours:1,hint:'Three boards of length '+n+'.'},()=>f.stock.push(n,n,n))
    }
  }
  if(f.stock.length>=3)for(const [id,[label,sizes,hint]] of Object.entries(orders))if(!skip(c,id)) {
    add('plan'+id,label,{group:'Work on the trestles',hours:0,hint:hint+' Cut '+sizes.join(', ')+'.'},()=>{
      const raw=f.stock.splice(0,3)
      const extra=c.wears('grRule')||c.rank('craft')>=4?1:0
      f.planSaw={raw,blanks:raw.map(x=>x+extra),id,need:sizes,now:0,taken:[],chalk:[]}
      c.log('Three boards up on the trestles. You can mark and rub out until everything fits.'+(extra?' A close allowance gives one extra mark per board.':''))
    })
  }
  if(!c.has('grSaw'))jobs('saw','Fit your own bow saw','You shape the warm wood of the grip about the crook of your hand. It has a black line on the back where you put the hot blade down before you knew where you wanted it.',{cost:{wood:1,iron:1},hours:3,hint:'Wear in hand for Craft, Blade and quicker cuts.'},()=>{c.give('grSaw');c.xp('craft',2)})
  if(!c.has('grBelt'))jobs('belt','Stitch a porter’s harness','The worn leather has two sets of holes from previous owners. You make another next to them. A little weight settles onto your hips when you try it with the first bag of nails. You feel up to another.',{hours:2,cost:{cloth:1,rope:1},hint:'Wear for Might and Haul. Improve your earnings at the slip.'},()=>{c.give('grBelt');c.xp('craft')})
  const {storm,wet,kind}=roadWeather(c)
  const strength=Math.max(0,Math.min(3,c.trait('haul')+Math.floor(c.trait('might')/2)))
  const pay=4+strength+(c.rank('wild')>=3?1:0)
  const protection=c.trait('rain')>0||c.wears('grCoat')
  const hours=4+(wet&&!protection?2:0)
  add('porter','Unload at the slip · '+coins(pay),{group:'Paid work',hours,hint:'For your own pocket. Weather — '+kind+(wet&&!protection?'. Two extra hours without rain gear.':'.'),disabled:storm&&!protection?'Storm. Wear rain gear or work inside.':''},()=>{
    c.give('coin',pay)
    c.log(c.pick([
      'Someone has been lifting from the sacks. A little run of black beans bounces down the steps each time you put a foot wrong. You can hear the children behind you keeping up with it.',
      'All morning the same two men take the weight off your shoulders and one of them is a dead ringer for Arn. By the time you stop you are as familiar with the difference between them as you were with the likeness.',
      'The woman on the gangplank spends the whole shift singing a rude song while the men below deck are trying to think up the last two lines. In the end an old man with his feet in the water supplies them.'
    ]))
    if(!f.porter){f.porter=true;c.xp('wild',2)}
  })
  const tally=3+Math.max(0,Math.min(4,Math.floor(c.rank('lore')/2)+c.trait('focus')))
  add('tally','Sort the dry cargo · '+coins(tally),{group:'Paid work',hours:4,hint:'Your pay. Knowledge of marks and a steady eye are worth money.'},()=>{
    c.give('coin',tally)
    c.log(c.pick([
      'You put the middling pieces with the middling pieces and the fines in a sack with a knot in it. There is no forgetting the taste of raw flour on your tongue when you leave.',
      'You start by smell and end by touch. You find a wedding ring in the last heap and keep it warm in your hand until someone comes along looking for it.',
      'You sort salt candles into little bundles, the ends to point inland and the middles dipped in wax for the journey. You catch yourself counting them again on the way out.'
    ]))
    if(!f.tally){f.tally=true;c.xp('lore',2)}
  })
}
const deliveries=[
 ['grStool','market',6,'The woman selling the cloth asks you to wait while she gets her husband out to sit on it. He comes in from the back. “Too low,” he says. She puts it where she wants it and pays.'],
 ['grBoat','quay',9,'The little girl insists on putting down the coins herself. There is a moment when she is unsure whether she will be allowed to keep the boat and the coins together. You turn the boat over to show her the little cork plug in the bottom.'],
 ['grBench','pass',16,'They were going to put it by the window till the post girl fell asleep on it where you set it down. There it stays for the rest of the winter, four paces clear of the door.']
]
export function sell(c,add) {
  for(const [id,at,price,text] of deliveries)if(c.at===at&&c.has(id)){
    const amount=price+Math.min(3,c.trait('speech')+Math.floor(c.rank('guile')/3))
    add('deliver'+id,'Deliver '+c.item(id).name+' · '+coins(amount),{group:'Penny Stairs',cost:{[id]:1},hint:'Paid into your own pocket.'},()=>{
      c.f.delivered=true;c.give('coin',amount);c.log(text)
      if(id==='grBench')c.mark('work','Furnished the Three Lamps')
    })
  }
}
