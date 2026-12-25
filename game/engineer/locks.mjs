import {works} from '../wright/local.mjs'
// A/B/C basins take 0..3. Shift a single measure downhill through one
// paddle, or a boat between level reaches. The lay-by is a separate cut.
// Launch creates a disposable board. No work orders expire while away.
export const orders=[
  {name:'Stonemason',water:[0,2,2],boats:'U..',pond:1,budget:3,par:9,goods:'a black load of paving stones',
   letter:'“My sister fell through the pavement in High Town yesterday. If you can imagine how small a person looks from a hundred fathoms you will know what I saw until she opened her parasol. Please send the stones.”',
   arrival:'As the load clears the gate, three stone setters run alongside hopping from sleeper to sleeper, intent on the new forks and old cracks in the cargo. The top stone is inscribed with a house number.'},
  {name:'School run',water:[0,1,3],boats:'..D',pond:2,budget:2,par:10,goods:'three dozen children and a teacher in chains',
   letter:'“He boxes in the evenings. The chains are for his muscles. We can confirm in writing that he is quite at liberty to leave.”',
   arrival:'Every child in the class climbs out and shakes the teacher’s hand. He has taught most of them for eight years. After they have gone he sits on the lock gate swinging his great shod feet back and forth over the water.'},
  {name:'High funeral',water:[0,1,3],boats:'U.D',pond:1,budget:4,par:16,goods:'a coffin going up, an empty hearse coming back',
   letter:'“By the laws of this family no corpse may pass another corpse. In the present instance the hearse is empty but we ask you to draw the curtains just the same.”',
   arrival:'In the coffin a bell begins to ring. The funeral party crosses itself. “Same old uncle,” says a boy. “He’s brought his alarm clock.” A pair of long green slippers comes down the gangplank and the flustered widow has her husband back.'},
  {name:'Famine packet',water:[0,2,3],boats:'U.D',pond:2,budget:3,par:16,food:true,goods:'rice for the comb, sick horses for the plain',
   letter:'“To the master of the stair, do you know how much a horse will eat in a week? They will do all right on the grass if you can only get them there.”',
   arrival:'It takes every hand in the guardhouse to get the horses on their feet. Then the tallest mare puts her nose down and takes a mouthful. An hour later you still have a fistful of her mane in your hand.'},
  {name:'The three widows',water:[0,1,2],boats:'UUD',pond:2,double:true,budget:6,par:23,goods:'two fireboats uphill, a lamp tanker down',
   letter:'“One at a time in the gates, please. My predecessor used to let the fireboats tie up in pairs. I expect you have heard what happened to my predecessor.”',
   arrival:'A red ensign from each boat. Every year from now on they will fire a rocket from the top of the stair for your birthday. You may tell them the date at your leisure.'},
  {name:'A fair exchange',water:[0,2,3],boats:'UDD',pond:1,double:true,budget:5,par:23,goods:'a county jail uphill, two sealed archives down',
   letter:'“The county jail is the last building in Glass Nook. I have been in it eighteen years by my count and six by the almanac of the assizes. If you have the means would you kindly send me the record of my trial.”',
   arrival:'At the foot of the staircase the petitioners force the locks on the county chests. At the top the jailer finds the doors open. The mirror courts have been trying one another’s reflections.'}
]
export const lockInit=()=>({lock:null,history:[],ships:orders.map(()=>0),sluice:0})
export function launch(o,cash=0){return {w:[...o.water],b:o.boats.split(''),side:'.',left:o.budget+cash,moves:0}}
const letters='ABC'
const cargo=b=>({U:'up',D:'down','.':'empty'})[b]
export function moves(o,l,recover=false){
  const result=[]
  function step(id,label,change){
    const t={...l,w:[...l.w],b:[...l.b],moves:l.moves+1}
    change(t);result.push({id,label,t})
  }
  const {w,b,side,left}=l
  if(left&&w[2]<3)step('fill','Fill C +1',t=>{t.w[2]++;t.left--})
  if(w[0])step('drain','Drain A −1'+(recover?' · recover 1':''),t=>{t.w[0]--;if(recover)t.left++})
  for(let j=0;j<2;j++){
    let a=j,c=j+1
    if(w[a]!==w[c]){
      if(w[a]<w[c])[a,c]=[c,a]
      step('pour'+j,'Pass 1 from '+letters[a]+' to '+letters[c],t=>{t.w[a]--;t.w[c]++})
    }else if((b[a]==='.')!==(b[c]==='.')){
      if(b[a]==='.') [a,c]=[c,a]
      step('sail'+j,'Tow '+letters[a]+' → '+letters[c],t=>{t.b[c]=t.b[a];t.b[a]='.'})
    }
  }
  if(w[1]===o.pond&&(side==='.')!==(b[1]==='.'))step('bay',side==='.'?'Shunt B into the lay-by':'Return from the lay-by to B',t=>{t.side=side.length>1?side[0]:b[1];t.b[1]=side.at(-1)})
  if(o.double&&w[1]===o.pond&&b[1]!=='.'&&side.length===1&&side!=='.')step('raft','Tie B alongside the first barge',t=>{t.side=side+b[1];t.b[1]='.'})
  if(b[0]==='D'&&!w[0])step('low','Deliver to the foot',t=>t.b[0]='.')
  if(b[2]==='U'&&w[2]===3)step('high','Deliver to the head',t=>t.b[2]='.')
  return result
}
export const clear=l=>l.b.every(x=>x==='.')&&l.side==='.'
const subsidy=c=>Number(!!c.f.chart)+(c.f.fen?2:0)+works(c,'water')
export function lockScene(c){
  const f=c.f,l=f.lock
  if(!l)return 'The Long Stair rises in three deep cuts on the inside of the folded knee. The lock houses have twin arched doors at the top and bottom, each with a little mat for the lock keeper’s wife to wipe her feet on. '+(f.fen?'The marsh supplies two extra measures per order.':'Restore the marsh or build a pump house here for extra water.')
  const o=orders[f.sluice]
  return o.name+' · '+o.goods+'. '+l.left+' fills left, '+l.moves+' moves, medal at '+o.par+'.\n\nFoot 0 → '+l.w.map((v,j)=>letters[j]+' '+v+' ('+cargo(l.b[j])+')').join(' → ')+' → Head 3. Lay-by at B '+o.pond+' ('+l.side.split('').map(cargo).join(' + ')+(o.double?', double berth':'')+').\n\nTow between equal levels. Pass water from higher to lower. Deliver down at A 0, up at C 3. '+(f.motors[3]?'The copper fish returns every drain to the supply.':'')
}
export function lockActions(c,add){
  const f=c.f,l=f.lock,o=orders[f.sluice],g='Long Stair'
  function start(i){f.sluice=i;f.history=[];f.lock=launch(orders[i],subsidy(c));c.log(orders[i].letter)}
  if(!l){
    orders.forEach((job,i)=>add('ship'+i,job.name+(f.ships[i]?' · best '+f.ships[i]+(f.ships[i]<=job.par?' ★':''):''),{
      hours:0,group:g,hint:job.goods+'. Lay-by '+job.pond+', '+(job.budget+subsidy(c))+' fills.',disabled:job.food&&!f.food?'Harvest four plots at the terraces.':''
    },()=>start(i)))
    return
  }
  for(const {id,label,t} of moves(o,l,f.motors[3])){
    const done=clear(t)
    add(id,label,{group:'Tend the locks',hours:done?3:0,hint:done?'Complete delivery.':'New levels '+t.w.join(' / ')+'.'},()=>{
      if(!done){
        f.history.push(l);if(f.history.length>80)f.history.shift();f.lock=t
        c.log((id==='fill'||id==='drain'||id.startsWith('pour'))?'The gauges settle at '+t.w.join(' / ')+'.':'The towmen wrap the last few fathoms around a post. '+label+'.');return
      }
      const i=f.sluice
      if(!f.ships[i]){
        c.log(o.arrival);c.give('coin',6);c.xp('craft',2);c.mark('ship'+i,'Passed the stair · '+o.name)
        if(i===5)c.give('oxWrit')
      }
      f.ships[i]=Math.min(t.moves,f.ships[i]||Infinity)
      f.lock=null;f.history=[]
      c.log('You discharge the last tow in '+t.moves+' moves.'+(t.moves<=o.par?' Medal time.':''))
      if(f.ships.every((n,k)=>n&&n<=orders[k].par)&&c.mark('stairs','Six medals on the Long Stair')){
        c.give('gem',2);c.log('In the middle of the night the keeper comes round with the two glass eyes of the old figurehead. The sockets are worn quite smooth.')
      }
    })
  }
  if(f.history.length)add('undo','Undo a move',{group:g,hours:0},()=>{f.lock=f.history.pop();c.log('The keeper takes back your last instruction.')})
  add('again','Recall this convoy',{group:g,hours:0,hint:'Start this run over with a fresh supply.'},()=>start(f.sluice))
  add('berth','Call off the run',{group:g,hours:0},()=>{f.lock=null;f.history=[];c.log('The barges tie up against the lower jetty.')})
  add('manual','Read the keeper’s log',{group:g,hours:0},()=>{
    c.log('“Each boat fills a chamber. Paddle water one measure either way between neighbours, even if this makes the lower the higher. Only C can take fresh water. Only A can drain out. At B there’s an old toll ditch just long enough to hide a boat while another goes past. On three-boat runs we open a double berth. The last in comes out first. If the supply is short, empty from A as seldom as possible. You can always undo an order until the last delivery.”\n\n'+o.letter)
  })
}
