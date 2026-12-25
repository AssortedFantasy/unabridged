import {appearance,nickname} from './street.mjs'

// Croft's cask is liable to duty on every tap after the first. A town
// with one cask, one valve and many miles of pipe is not in the tariff.
const stops={
  green:{
    place:'Brackenford Green',name:'the cattle pump',crowd:'the drovers',bid:5,
    notice:'The chain at the pump bucks twice. The cattle back away from the trough in a body. A man halfway through washing his face looks up, sniffs and puts his mouth under the spout.',
    role:['field','house','bear','hand'],craft:'Bring up the harvest cups',
    story:'The oldest law of the fields. A cup for every hand at the taking in of the corn. A man with half a turnip in his pocket insists that this afternoon counts.',
    tax:'The assessor has to walk to the other end of the green to fetch his seal. By the time he gets back the drovers have fetched the horses too.',
    count:1,looks:['hand','rich'],
  },
  market:{
    place:'Cloth Market',name:'the wool fountain',crowd:'the cloth sellers',bid:7,
    notice:'Through the pipe that usually supplies the dyers comes a cough, a rattle, a little rush of foam. Nan opens a row of umbrellas without a word.',
    role:['folio','barter','palm','oath'],craft:'Claim the merchants’ sample',
    story:'You put one glass down in front of each merchant and invite them to taste. No sale here, naturally. The silver is for the umbrellas.',
    tax:'Nan takes a penny out of the till and runs it round the edge of the receipt. “A busy day for a small coin.”',
    count:2,looks:['fine','quiet'],
  },
  quay:{
    place:'Orr Ferry',name:'the landing pipe',crowd:'the ferry queue',bid:6,
    notice:'The ferry lifts on its chain. The people at the back of the queue can see over the heads of the people at the front and all together they begin to run.',
    role:['ford','wolf','salt'],craft:'Count a water ration',
    story:'“A ration for a crossing that lasts longer than an hour.” You lay your watch on the table and cast the empty boat adrift. Everyone looks at the pilot. Everyone looks at the watch.',
    tax:'The pilot catches the duty glass just before it hits the deck. He holds it up a good long time before he drinks.',
    count:1,looks:['quiet','hard'],
  },
  pass:{
    place:'High Drovers’ Road',name:'the public bath',crowd:'the pass hands',bid:10,
    notice:'The bath man is a wall of wet hair in an apron. “How deep can you make it?” he asks. There are more paying customers in the steam behind him than there are on the road.',
    role:['ward','edge','join','clock'],craft:'Invoke the standing garrison order',
    story:'Any barrack with a cracked supply pipe is entitled to a barrel. You point out the crack. A corporal in the bath makes a brave attempt to stand to attention.',
    tax:'The bath man throws a bucket of cold water at the collectors to make sure they leave the premises fit for duty.',
    count:3,looks:['hard','known'],
  },
  woods:{
    place:'Hartwood',name:'the hollow tree',crowd:'the sawyers',bid:5,
    notice:'A man is leaning against a tree listening to it. “I’ve heard a horse in there before now,” he says. “I’ve never heard a cork come out of a bottle.”',
    role:['oracle','glass','waste'],craft:'Appraise the running sap',
    story:'It takes some very fine instruments to distinguish a gallon of brown ale from the springtime generosity of a tree. Fortunately the collector has left his spectacles at home.',
    tax:'The sawyers set the tax cup out on the stump with all the other cups. There is a terrible accident with a mallet.',
    count:1,looks:['hand',''],
  },
}
const rank=c=>Math.min(3,Math.floor(c.rank('guile')/3))
const open=c=>c.f.supper.taps
const versed=(c,t)=>t.role.includes(c.job)||
  (c.past==='cell'&&c.at==='market')||(c.past==='mill'&&c.at==='pass')||
  (c.past==='field'&&c.at==='green')||(c.past==='chart'&&c.at==='quay')
function quota(c,t) {
  const f=open(c)
  return t.count+Number(f.red>=3)+Number(c.fame>=30&&c.at!=='pass')
}
const pressure=c=>12+rank(c)+Number(c.past==='mill'||c.past==='cell')*2+Number(c.f.supper.known)
const labels=t=>t.served.map(k=>stops[k].place).join(', ')
const line=c=>{
  const t=open(c)
  return t.served.length+'/3 taps · '+t.left+' pints left · '+t.take+' coin in the pot · '+t.red+'/3 attention.'
}
export function pipeScene(c) {
  const t=open(c)
  if (!t) return 'Croft the brewer has charged the mains with her strongest beer. Under the tariff the first tap is free. Every other tap costs a duty in kind. She has bet the excise men that she can sell at three different pumps from one cask.'
  return line(c)+'\n'+(t.served.length===3?'Settle up with Croft.':'Deliver 3 pints to each of three different outlets. The green, Cloth Market, Orr Ferry, the high road and Hartwood all have pumps.')
}
export function pipeJournal(c) {
  const t=open(c)
  return t?'Croft’s barrel · '+line(c)+(t.served.length===3?' Return to the Red Boar.':' Visit the green, market, ferry, high road or Hartwood. Already served · '+(labels(t)||'none')+'.'):''
}
export function runningScene(c) {
  const t=open(c),k=stops[c.at]
  if (!t||!k||!t.exposed||t.exposed!==c.at||t.served.includes(c.at)) return
  return k.notice+'\n'+line(c)
}
function sale(c,extra,fee,risk,text) {
  const t=open(c),s=stops[c.at]
  t.served.push(c.at)
  t.left-=3+extra
  t.take+=s.bid+fee
  t.red=Math.min(3,t.red+risk)
  t.exposed=''
  c.xp(risk?'guile':'heart',2)
  c.log(text+' You put '+(s.bid+fee)+' coin in the pot. '+line(c)+(t.served.length===3?' Croft will be waiting under the inn.':''))
}
export function outside(c,add) {
  const t=open(c),s=stops[c.at],group='Croft’s beer'
  if (!t||!s||t.served.length>=3||t.served.includes(c.at)) return
  if (t.exposed!==c.at) {
    add('boar:show','Draw beer from '+s.name,{group,hours:0,hint:s.crowd+' will pay '+s.bid+' coin. Inspect terms before selling.'},()=>{
      t.exposed=c.at
      c.log(s.notice)
    })
    return
  }
  const extra=t.served.length?quota(c,s):0
  const guise=s.looks.includes(appearance(c))&&t.red<3
  if (t.left>=3+extra) add('boar:duty','Pay the duty in beer',{group,hint:'Use '+(3+extra)+' pints in all. Take '+s.bid+' coin without attracting notice.'},()=>{
    sale(c,extra,0,0,extra?s.tax:'The first tap is free. The collector has to stand there with an empty glass in his hand.')
  })
  if (t.left>=3) {
    if (versed(c,s)) add('boar:writ',s.craft,{group,hours:0,
      hint:'Use only 3 pints. Earn 2 extra coin and a point of attention.'},()=>sale(c,0,2,1,s.story))
    if (guise) add('boar:front','Stand in for the regular',{group,
      hint:'You look the part. Three pints. Earn 4 extra coin and 2 attention.'},()=>{
      sale(c,0,4,2,'“You’re late!” The man with the chalk waves you through without asking a question. You feel his eyes on your back all the way to the pump.')
    })
    add('boar:paper','Make the collector read the tariff',{group,hours:c.past==='cell'||c.job==='folio'?1:3,
      hint:'Use only 3 pints. Take 2 coin less. At 3 attention, all later duties rise by a pint and disguises fail.'},()=>{
      sale(c,0,-2,1,'Every stop in the tariff, every incomprehensible bit of grammar and the clerk’s marks down the edge. By the time he gets to the end there is nothing left to tax.')
    })
  }
  add('boar:defer','Close this pump for now',{group,hours:0,hint:'Keep the beer. You may return.'},()=>{
    t.exposed=''
    c.log('You give the handle a short hard twist. The foam retreats inside the pipe.')
  })
}
export function taproom(c,add,win) {
  const f=c.f.supper,t=open(c),group='The duty bet'
  if (!t) {
    add('boar:start','Take the key to the pumps',{group,cost:f.won?{coin:8}:{},hint:pressure(c)+' pints. Three stops. You pay no duty on the first. Keep what you earn when you return.'},()=>{
      f.taps={left:pressure(c),red:0,take:0,served:[],exposed:'',pump:false}
      c.log('Croft opens a valve as big as a mill wheel and the whole room smells of hot bread. “They can tax the next tap if they ever find out where it is. Go on!”\n\n'+pipeScene(c))
    })
    return
  }
  if (t.served.length<3) {
    add('boar:pump','Work the cellar pump',{group,hours:2,disabled:t.left>=9?'You already have enough for three untaxed draws.':'',
      hint:'Draw 3 more pints. The men upstairs will hear it. +1 attention.'},()=>{
      t.left+=3
      t.red=Math.min(3,t.red+1)
      c.log('All the action is in the hip. For about a minute and a half you feel marvellously strong. Then it begins to tell.')
    })
    add('boar:plan','Read the collector’s slate',{group,hours:0},()=>{
      c.log(Object.values(stops).map(s=>s.place+' · '+s.bid+' coin · '+s.count+' duty.').join('\n')+
        '\n\nEach crowd buys three pints. First stop has no duty. At three attention all later duties rise by one. If everyone knows you by sight, add a pint except in the public bath. Arguing over the tariff always works for a smaller payment.')
    })
  } else add('boar:cash','Split the takings',{group,hint:t.take+' coin. '+(t.left>=3?'Three or more pints left earn a flask to take away.':'Every penny in the pot is yours.')},()=>{
    c.give('coin',t.take)
    if (t.left>=3) c.give('coreBrown')
    f.tapped+=t.take
    f.taps=null
    c.log('Croft pours out the collector’s purse into your lap. “'+nickname(c)+'!” Every hand in the room goes up. The second shout is from the public bath, up through the pipes. '+t.take+' coin.')
    if (!f.won) win(c)
    if (t.red===0) c.mark('square','Beat the excise on their own terms')
  })
}
