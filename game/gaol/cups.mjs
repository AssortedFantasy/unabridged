// The saucers can be played before entry to the prison, even after reform.
// gaol:house is a permanent asylum at Broken Cups, gaol:tooth opens a way
// through the dog gate. gaol:north installs the white cup from the Two Pins.
import {cups} from './glaze.mjs'
import {fresh,render,linkActions} from './links.mjs'
import {keys,portraits,closed,live,lead,decide,outsidePortrait,worker} from './portraits.mjs'
import {exit,give} from './rules.mjs'
export const teaPlace={name:'The potters’ table',links:['gaolHouse'],desc:'The potters cement broken crockery into the long table under the bridge. The pictures run across the cracks, a single painted road from one side to the other. In the nearest saucer a red horseman is getting smaller.'}
export const teaItems={
  gaolClasp:{name:'Cuff of the little hours',tags:'brass tool',slot:'offhand',traits:{focus:1,craft:1},desc:'A shackle that can switch ends in mid-air. Ask the flying instructor at the Two Pins.'},
  gaolMug:{name:'Portable tenement',tags:'ceramic furnishing',slot:'back',traits:{haul:2,warmth:1},desc:'Thirty-four doors around the inside of a half-pint mug. The neighbours keep the place warm.'},
  gaolCup:{name:'Porcelain kernel',tags:'ceramic seed',slot:'charm',traits:{spirit:2,speech:1},desc:'A little silvery grain from the swan’s feeding cup. Plant it at the Two Pins.'}
}
function boardFor(u){
  const d=cups[u.k]
  return worker(u,'sky')?{...d,limit:d.limit+4}:d
}
export function teaLead(c){
  const u=c.f.cups
  if(!u)return ''
  return [lead(u),u.run?'Resume '+cups[u.k].name+' at the potters’ table.':!u.charter?'At the potters’ table under Broken Cups, '+(u.cleared.pall?'answer the enameller.':'settle two lives and find the centre of the table.'):'',u.cleared.north&&!c.done('hostages:kernel')?'Plant the porcelain kernel at the Two Pins after the last oath.':''].filter(Boolean).join(' ')
}
export function teaScene(c){
  const u=c.f.cups
  if(!u)return 'Somebody has put a hand up through the glaze. They want you to pass them a length of fine wire.'
  if(u.run)return render(c,boardFor(u))
  if(u.portrait)return portraits[u.portrait].text+'\n\nStolen hours '+u.time+'. '+(u.seen[u.portrait]?'The witness is home.':'')
  return ['Hours to spend '+u.time+' · Lives settled '+closed(u)+'/4 · Tenants '+(live(u).map(k=>portraits[k].name).join(', ')||'none')+'.',
    teaLead(c),u.charter==='borough'?'The chimneys have begun to smoke. A new street is going up around the salt.':u.charter==='amnesty'?'The scene on the table now shows an open field. A few people have made themselves tents from the corners of a napkin.':u.charter==='rent'?'A clerk is standing by the sugar tongs collecting rent.':''].filter(Boolean).join('\n\n')
}
function intro(c){
  c.f.cups={cleared:{},decisions:{},seen:{},saved:{},time:0,run:null,path:'',k:'',portrait:''}
  c.log('Two people no bigger than your thumb climb out and sit on the rim. They are called Eel and Pin. They show you the chain that runs between them. One link for each of them. Two empty links in the middle.\n\n“Come twice,” says Pin. “Once for each foot.”\n\nThe kitchen swells round you like the roof of a cathedral. You are looking up through the red tea at the underside of a spoon.')
}
function finish(c,r){
  const f=c.f,u=f.cups,k=u.k
  if(r.extra&&!u.saved[k]){
    u.time++;u.saved[k]=true
    c.log('An hour of somebody’s life, warm and round in the palm of your hand.')
  }
  u.run=null;u.path=''
  if(u.cleared[k])return c.log('The same picture at a different time of day. The old changes hold.')
  u.cleared[k]=true;c.xp('guile',2)
  if(k==='red'){
    c.give('gaolClasp')
    c.log('You come up coughing. In your hand is a man who is exactly sixty minutes old. “Every time the prison bell rings early,” he says, “they put the difference here.”\n\nHe takes the little shackle off your wrist. One turn and it will fit a giant. “There are four people I’d like you to meet. The people whose hours we are. Do you think they miss us?”')
  }else if(k==='gate'){
    c.mark('tooth','Hollowed out a tooth of the dog gate')
    c.log('On the table the little lock comes away. Above you, on the bridge, forty pounds of brass fall into the river. Now you can take a whole crew out from the dog gate at the Hundredweight for an hour or a line.')
  }else if(k==='pall'){
    c.log('Under the man’s fingernails are the blue eyes of a dozen unfinished faces. “I used to paint peaches,” he says. “A little boy playing with a hoop. Then one day they gave me these.” He passes you an order drawn on the King’s time.\n\nYou have found the man who can paint a whole new world onto the table. He wants to know who will own it.')
  }else if(k==='north'){
    c.mark('north','Recovered a seed of the swan’s winter palace')
    c.give('gaolCup')
    c.log('A woman with white eyelashes reaches into the winter feed and picks out a single grain. It rings very faintly when you shake it. “Plant it on the school ledge at the Two Pins. Leave a good deal of room.”')
  }else c.log(portraits[k].text+'\n\nVisit '+portraits[k].place+' or give the hour a life of its own here.')
}
function job(c,add,k){
  const u=c.f.cups,d=cups[k]
  if(u.saved[k])return
  const p=portraits[k]
  add('cup'+k,(u.cleared[k]?'Recover the hour · ':'Enter · ')+d.name,{group:'Painted roads',hint:(p?p.name+' · '+p.place+'. ':'')+d.story+' Undo freely.'},()=>{
    u.k=k;u.path='';u.run=fresh(boardFor(u))
    c.log('Eel clicks shut one manacle and Pin the other. The tea goes up over your head.')
  })
}
function charter(c,add){
  const f=c.f,u=f.cups
  const group='The enameller'
  if(!u.charter){
    const vote=(k,label,hint,text)=>{
      add('deed'+k,label,{group,hint},()=>{
        u.charter=k
        if(k==='borough'){c.give('gaolMug');c.mark('house','Founded a house for people who have served time')}
        if(k==='amnesty')give(f,'pass',4)
        if(k==='rent')f.cash+=15
        c.log(text)
      })
    }
    vote('borough','Give every little person the freehold','Build a refuge, gain a Portable tenement and invite wards from the Two Pins.','You make a mark in the wet clay. The next person fits her whole family into it. By evening what was once your thumbprint is a street of lamps.')
    vote('amnesty','Order a jail delivery','Gain four passes and a daily double in the Hundredweight.','Pin takes a wet rag and wipes the wall away. In the kitchen, with a great sigh, every cupboard in the place swings open.')
    vote('rent','Lease the picture to the counting club','15 eyes now and daily work collecting rent.','The ink dries on the lease. A man with a bag of bone rings comes over the hill and knocks at the first door. He is all of nine minutes old.')
    return
  }
  if(u.charter==='rent'&&u.rent!==c.day)add('cupRent','Collect the table rent',{group,hours:3,hint:'Four eyes once daily.'},()=>{
    u.rent=c.day;f.cash+=4;c.log('A few families pay in bits of old umbrella. The club values the material highly.')
  })
  if(u.charter==='borough'&&u.shift!==c.day)add('cupTable','Set out a meal on the new street',{group,hours:3,cost:{bread:1},hint:'Gain two eyes and one hour, once a day.'},()=>{
    u.shift=c.day;f.cash+=2;u.time++;c.log('One thick slice of bread makes nine tables. People come in relays. The last shift takes the furniture home.')
  })
}
export function teaActions(c,add){
  const f=c.f,u=f.cups
  if(c.at!=='gaolMosaic'){
    if(!u)return
    outsidePortrait(c,add)
    if(f.mode&&!f.menu&&!f.wave){
      const group='The little hours'
      if(c.at==='gaolGate'&&u.cleared.gate){
        const free=c.state.bag.hostagesCord||u.time>0
        add('tooth','Pass through the dog’s tooth',{group,hint:'Escape with any crew. '+(c.state.bag.hostagesCord?'The wrist cord of the Two Pins carries everyone.':u.time?'Spend one stolen hour.':'Spend one prison line.'),disabled:free||f.goods.line?'':'Need a prison line or a stolen hour.'},()=>{
          if(!c.state.bag.hostagesCord){
            if(u.time)u.time--
            else give(f,'line',-1)
          }
          exit(c,'tooth','The inside of the tooth opens into a well with a very narrow ledge. You sidle all the way round and emerge under a table at Broken Cups.')
        })
      }
      if(u.charter==='amnesty'&&u.cover!==c.day)add('teaCover','Call the people of the plate',{group,hours:0,hint:'One double, once a day. Covers a missed weighing.'},()=>{
        u.cover=c.day;f.cover++;c.log('Two little people get under the blanket with a stick and make a fair imitation of your toes.')
      })
      if(c.at==='gaolCell'&&f.mode==='bond'&&f.term>0&&u.time)add('teaTime','Credit one hour to your sentence',{group,hours:0,hint:'Spend one of '+u.time+' stolen hours. One hour less to work.'},()=>{
        u.time--;f.term--;c.log('You clap the little disc between your hands. The man on the next bed jerks awake. “I was just getting to the good bit.”')
      })
    }
    return
  }
  if(!u)return void add('porcelain','Lend a hand to the people in the tea',{hours:0},()=>intro(c))
  if(u.run)return linkActions(c,add,boardFor(u),r=>finish(c,r))
  if(u.portrait)return decide(c,add,u.portrait)
  if(!u.cleared.red)return job(c,add,'red')
  for(const k of keys){
    job(c,add,k)
    const p=portraits[k]
    if(u.cleared[k]&&!u.decisions[k])add('hour'+k,'Meet '+p.name,{group:'Stolen lives',hours:0,hint:u.seen[k]?'Their old address is known.':'Visit '+p.place+' to hear the witness. You can give them a lease now.'},()=>{
      u.portrait=k;c.log(p.text)
    })
  }
  if(keys.some(k=>u.cleared[k]))job(c,add,'gate')
  if(closed(u)>=2)job(c,add,'pall')
  if(c.done('hostages:moult'))job(c,add,'north')
  if(u.cleared.pall)charter(c,add)
}


