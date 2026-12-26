// Exhibits are predicates on a real recorded race. Prepare the 24 possible
// closing tunes when the file is opened. Keep the witnesses, never the
// player's verdict, in source. Each charge admits both forms of relief.
import {lofts,newWing,tracks,play,bells,bands,standing,signal,course} from './flight.mjs'

const hearings=[
  {
    title:'The two-penny knife',track:3,field:'0357',open:'0123',favourite:3,
    charge:'The boy who sharpens the clerks’ pencils has been found with the winning pigeon’s band on his knife. The union says he took it off Bannock at the post. He says he put it on a week earlier to stop the handle splitting. If Bannock lost, there was no theft.',
    witness:[
      ['Tess, cart girl','call',0,2,'The silver was first out. There’s no mistaking the sound of money.'],
      ['Pell, fisherman','seventh',0,2,'Thimble went clean over my mast with one bell left.'],
      ['Aunt Sun','sixth',3,1,'I had two more to count when that whistling bird went by the shop.'],
      ['Cal, foundry hand','call',1,0,'At six I was still holding the clapper. Old iron, a crack right across it.'],
      ['Sefa, sweep','place',0,3,'I was on the gutter for the last one and she came right down in my cap.'],
      ['South watch','seventh',2,1,'The red post pigeon was level with the parade balcony. The last guard was on his way up.']
    ],
    quiet:'The union sends the knife back with a new handle. He puts the old one on again in the morning. His father cut the notches.',
    public:'Bannock’s handler has to spend a morning sharpening pencils. Three separate clerks ask him if he knows a boy who can do it properly.',
    later:'He has taken the job of cutting the chalk for the public slate. He still sets every piece on its end to check it for a lean.'
  },
  {
    title:'An hour of clean air',track:5,field:'8146',open:'2031',favourite:0,
    charge:'The dyers promised to put out the blue fires for an hour if Calico lost. They have kept them going day and night since the Pea Cup. A little woman has walked up from the laundry in a coat the colour of river mud. “It was cream,” she says.',
    witness:[
      ['Nell, laundress','sixth',3,0,'You could see the silver button going in and out of the sheets.'],
      ['Crow, pea sorter','sixth',2,0,'At six our bird put a foot in the water. I saw the print on the white brick.'],
      ['Hugh, baker','sixth',1,1,'I’ve got the ovens halfway up the house. He came to the window for his crust as usual.'],
      ['Bram, tally clerk','place',3,1,'Second bird. Two buttons. You tell me who it was.'],
      ['Cousin Isa','place',2,3,'Our poor Jack. I went outside to take the green pennant down.'],
      ['Bim, furnace stoker','call',0,0,'The first of the last four was ours. I struck it myself.']
    ],
    quiet:'For one hour a day the water runs perfectly clear. Half a hundred women lift a sheet up together to see whether it is white.',
    public:'The furnace doors open in front of the whole league. Inside each is a little tin clock with the hands soldered together. The women get the right to pull the damper themselves.',
    later:'On the first clear washing day of the year your whole street appears on the line in order of height. It is possible to tell the tenants by the elbows.'
  },
  {
    title:'The champion’s wake',track:9,field:'4620',open:'1203',favourite:0,
    charge:'Jack Straw was put on the roll of dead champions. The pea women object. “He was an ordinary bird. We’d like to bury him at the back of the factory, under the pear tree.” If he lost his last race, the city must give him back.',
    witness:[
      ['Rill, glazier','sixth',3,2,'For a moment there were two sets of feather trousers in the sun. Both high, both going my way.'],
      ['Moss, clock man','place',3,2,'She came third. I remember because there was a film of soot on the clock.'],
      ['Lett, charwoman','sixth',1,0,'The buttons flashed in the dark underneath the watch. It was still two calls from the finish.'],
      ['Rope dancer','sixth',2,0,'I looked down. I saw my old bird a long way below me.'],
      ['The kite club','sixth',0,2,'The basket came in twice. Jack caught the string on the way up.'],
      ['The night nurse','seventh',3,1,'We were still sitting up at seven. The pigeon flew through our room and took a piece of bread.']
    ],
    quiet:'They carry him in a tea chest through the back of the factory. There are twenty-seven handles on it. A whole shift takes the afternoon off.',
    public:'The city takes a name off the marble and lifts its own gates for the women to pass. Half the street goes up behind them. The pear tree is white with blossom.',
    later:'A small tin on the factory sill holds the teeth of twenty-seven children. They are saving for a headstone.'
  }
]
function ways(s){
  return s.length?Array.from(s,(x,i)=>ways(s.slice(0,i)+s.slice(i+1)).map(rest=>x+rest)).flat():['']
}
const label=(h,[,kind,i,n])=>kind==='call'?'Call '+(5+i)+' · '+bells[n]:lofts[h.field[i]].name+
  (kind==='place'?' finished '+['first','second','third','last'][n]:(kind==='sixth'?' after six':' after seven')+' · '+bands[n])
function possible(h){
  const wing=Array.from(h.field,i=>newWing(lofts[i])),road=tracks[h.track].road
  const halfway=play(wing,road,h.open)
  return ways('0123').map(s=>{
    const sixth=play(halfway,road.slice(4),s.slice(0,2)),seventh=play(sixth,road.slice(6),s[2]),order=standing(play(seventh,road.slice(7),s[3]))
    const facts=h.witness.map(([,k,i,n])=>k==='call'?Number(s[i])===n:k==='place'?order[n]===i:(k==='sixth'?sixth:seventh)[i].h===n)
    return {s,wins:order[0]===h.favourite,facts}
  })
}
const compare=(r,picks)=>{
  const possible=r.rows.filter(x=>picks.every(i=>x.facts[i]))
  return {yes:possible.filter(x=>x.wins),n:possible.length,example:possible[0]?.s}
}
const result=a=>a.n?a.yes.length+' of '+a.n+' possible finishes support the charge.':'The witnesses contradict each other.'
export const hearingInit=()=>({bench:null,judgments:[]})
export function benchScene(f){
  const r=f.bench
  if(!r)return 'Hearings settled · '+f.judgments.length+'/3.'
  const h=hearings[r.k],a=compare(r,r.picks)
  return [h.title+' · '+tracks[h.track].name+'\n'+h.charge,
    'Claim · '+lofts[h.field[h.favourite]].name+' won. First four · '+signal(h.open)+'. Remaining course · '+course(tracks[h.track].road.slice(4))+'. Each bell left once.',
    'The clerks replay all 24 orders. Challenge the win with two witnesses for a private settlement, or prove the exact finish with three for a public ruling. Your witnesses must agree.',
    'On the stand · '+(r.picks.map(i=>h.witness[i][0]).join(', ')||'none')+'. '+result(a),
    a.n?'One possible close · '+signal(a.yes[0]?.s||a.example)+'.':''].filter(Boolean).join('\n\n')
}
function decide(c,publicly){
  const f=c.f,h=hearings[f.bench.k]
  f.bench=null;f.judgments.push(publicly)
  c.log(publicly?h.public:h.quiet)
  if(publicly){
    c.xp('lore',2)
    if(c.mark('ruling','Won a public ruling at the Eel and Abacus'))c.log('From now on the kettle returns one coin on your first losing slip each day.')
  }else{
    c.xp('heart',2)
    if(c.mark('terms','Made a private settlement on Oyster Street'))c.log('Neighbours offer a permanent extra line for the White Flight.')
  }
  if(f.judgments.length===3){
    const n=f.judgments.filter(Boolean).length
    c.give('derbySlate');c.mark('justice','Settled the three complaints against the pigeon league')
    c.log((n>=2?'The clerks agree to list every finish on the wall outside the tavern. Every morning someone has gone round each name in coloured chalk.':'The tavern lends its back room to the neighbours. Some disputes now take all of a minute. Some take as long as a whole childhood.')+'\n\n'+hearings.map(x=>x.later).join(' '))
  }
}
export function hearingsDesk(c,add){
  const f=c.f,r=f.bench
  if(!r){
    if(f.days+f.starts>=2&&f.judgments.length<3){
      const k=f.judgments.length,h=hearings[k]
      add('hearing','Hear a complaint · '+h.title,{group:'League bench',hours:0,hint:'Use testimony to challenge a race result. No stake.'},()=>{
        f.bench={k,rows:possible(h),picks:[]};c.log('Kett clears the slips off the table. Two clerks set out twenty-four little copies of the same racecourse.')
      })
    }
    return
  }
  const h=hearings[r.k],a=compare(r,r.picks)
  h.witness.forEach((w,i)=>{
    const on=r.picks.includes(i),next=on?r.picks.filter(j=>j!==i):[...r.picks,i]
    add('witness'+i,(on?'Excuse ':'Call ')+w[0],{group:'Witnesses',hours:0,hint:label(h,w)+'. '+result(compare(r,next)),disabled:next.length>3?'Only three can sit.':''},()=>{
      r.picks=next;c.log(on?'The witness goes out into the street.':w[0]+' · “'+w[4]+'”')
    })
  })
  if(r.picks.length===2&&a.n&&!a.yes.length)add('quiet','Settle between neighbours',{group:'Ruling',hint:'Permanent. First quiet agreement adds one free line per White Flight.'},()=>decide(c,false))
  if(r.picks.length===3&&a.n===1&&!a.yes.length)add('publish','Put the true finish on the wall',{group:'Ruling',hint:'Permanent. First public ruling returns one coin on the first losing slip each day.'},()=>decide(c,true))
  add('adjourn','Adjourn the hearing',{group:'Ruling',hours:0,hint:'Reopen with an empty bench.'},()=>{f.bench=null;c.log('The clerks leave the pieces out for the morning.')})
}
