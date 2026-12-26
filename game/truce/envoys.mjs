import {town,home,flag,ring,gate,seats,choose,port,envoy,paragraphs,dot,list} from './dominions.mjs'

// Municipal powers are voluntary, irrevocable grants. The player's word to
// a delegation can soften a veto without deciding the town's final flag.
export const papers=()=>({
  charter:ring.map(()=>false),favour:[0,0,0],settled:['','',''],
  riders:false,foot:false,arms:0,horse:0,
  ferry:false,height:4,burn:2,leg:0,caught:[],mapped:false,
  marriage:false,heardWell:[],bride:-1,garland:-1
})
function release(c,k,result,text,n=2){
  const f=c.f
  f.favour[k]=n;f.settled[k]=result
  for(const i of ring)if(home[i]===k)f.charter[i]=true
  c.xp(['guile','craft','heart'][k],2)
  c.log(text+'\n\n'+flag[k]+' · +'+n+' at the table and one campaign courier. '+list(ring.filter(i=>home[i]===k).map(i=>town[i]))+' may now fly free flags.')
  c.mark(['bridge','keel','widows'][k],['Brought the prisoners of the Bell across','Ran a lifeboat through the mane','Settled the eight-year funeral'][k])
}
const mounts=['lead their own horses','ride double with the returning merchants','send the horses over first']
const weapons=['carry their sabres','surrender their sabres at the gate','serve as bridge bearers, sabres slung beneath the planks']
function rules(f){
  const riding=!f.foot||f.horse===1
  return [
    [!riding||f.arms!==0,'Bell · no armed rider shall pass.'],
    [f.arms!==1,'Siv · no soldier shall surrender a sabre.'],
    [f.horse!==2,'The groom · no horse crosses without its owner.']
  ]
}
const draft=f=>paragraphs([
  'Nine hundred prisoners have been waiting on this side of the bridge for a year. Three oaths bind the ferry. The queen’s son is the youngest man in the column. His moustache has come in while they waited.',
  rules(f).map(([ok,s])=>(ok?'✓ ':'× ')+s).join('\n'),
  'Orders · '+(f.foot?'walk':'ride')+', '+mounts[f.horse]+', '+weapons[f.arms]+'.'
])
function bridge(c,add,i){
  const f=c.f,a=choose(add,'The prisoners')
  if(!f.riders){
    if(i===0)a('promise','Take Queen Siv’s parole','Inspect the three oaths and arrange an exchange at Bell.',()=>{
      f.riders=true;c.log('“Do you know how a soldier can formally ride a bridge?” asks Siv. “You can carry it. We were a very poor nation when we drew up these laws.”')
    })
    else a('queen','Ask after the prisoners','The queen is waiting at Bit.',()=>c.log('They have been here long enough for the grass to grow back between the tent ropes. See Siv at Bit.'))
    return
  }
  if(i===0){a('parade','Bring the column to Bell','Go with the prisoners to review the orders.',()=>{c.move(gate[5]);c.log('The sleeping horses swing their heads round in an elegant slow wave.')},'',1);return}
  a('walk',f.foot?'Mount the riders':'Order a crossing on foot','Pillions always count as riders.',()=>{
    f.foot=!f.foot;c.log(draft(f))
  })
  for(const j of [0,1,2])if(j!==f.arms)a('sabre'+j,['Carry sabres','Stack arms by the gate','Build the bridge on sabres'][j],weapons[j]+'.',()=>{f.arms=j;c.log(draft(f))})
  for(const j of [0,1,2])if(j!==f.horse)a('horse'+j,['Keep horses with their owners','Join the merchant train','Drive the herd ahead'][j],mounts[j]+'.',()=>{f.horse=j;c.log(draft(f))})
  a('cross','Send the nine hundred over',f.arms===2?'A company of bridge builders. Keep their folding span.':'The standing cavalry goes home. Keep a swift remount.',()=>{
    if(f.arms===2){
      c.give('truceSpan')
      release(c,0,'builders','One by one the soldiers take a plank on the shoulder. Each sabre holds one board to the next. Bell concedes that what has crossed the bridge is chiefly another bridge. The new pontoon corps elects the queen’s son its cook.')
    }else{
      c.give('trucePony')
      release(c,0,'riders','Bell concedes that a pedestrian may go as heavily armed as he likes. The last man to cross is a long young fellow that Siv takes a good minute to recognise. He has brought her a shaggy hill pony with a bad opinion of roads. She passes it on to you.')
    }
  },rules(f).some(([ok])=>!ok)?'Respect all three oaths.':'',2)
}

// Balloons fly the same five gusts every time. Exact altitudes pick up a
// party. A second flight is allowed before handing in the manifests.
const lifts=[-1,2,-2,1,-1]
const goals=[5,6,4,4,5]
const party=['sawyers','shipwrights','nurses','sail loft','printers']
const sign=x=>x>0?'+'+x:String(x)
const report=f=>dot([f.caught.length+'/5 safe',list(f.caught.map(i=>party[i]))])
function balloon(f){
  if(f.leg===5)return paragraphs(['The boat is moored to the yard at Seat. '+report(f)+'.','Three parties will suffice. Bring all five for the shipwrights’ new sail. You may make a fresh flight before signing.'])
  return paragraphs(['A rope factory on the mane is coming down. Five crews have made it to the end of a hair apiece. The lifeboat’s tender line will miss a crew unless you match their height exactly.',
    dot(['Height '+f.height,'Fuel '+f.burn,report(f)]),
    lifts.slice(f.leg).map((w,j)=>party[j+f.leg]+' · gust '+sign(w)+' → catch at '+goals[j+f.leg]).join('\n'),
    'Stay between heights 1 and 7. Fire gains 2 before the gust. Venting loses 1.'])
}
function yard(c,add,i){
  const f=c.f,a=choose(add,'The lifeboat')
  if(!f.ferry){
    if(i===1)a('balloon','Volunteer for Petrel’s lifeboat','Pilot a paper balloon from Comb to Seat.',()=>{
    f.ferry=true;c.log('Petrel has removed the whole navy from the hull except for a small woman at the stern. “That is my mother. She knows the winds here. She will tell you what to expect. We practise under tow. When we countersign the manifest, we cut loose and fly it for real.”')
    })
    else a('admiral','Inspect the empty slip','Meet the admiral at Comb.',()=>c.log('A hawser goes up into the black hair and ends in a puff of fibre. The only remaining boat is moored at Comb.'))
    return
  }
  if(f.leg===5&&i===2){
    a('dock','Countersign the manifest','Keep this flight. Three crews earn both charters and +2 from Kite. Five earn a sail.',()=>{
      const full=f.caught.length===5
      if(full)c.give('truceSail')
      release(c,1,full?'sail':'raft',full?'There is nowhere for the boat to dock. Every single freed hand is busy helping the next ship into the water. Petrel gives you the first sheet of silk off the rescued loom.':'The first crews over the rail get immediately to work on a second boat. This time Petrel ties the rope round his own waist. The small woman at the stern gives you the bow seat on the pier.')
    },f.caught.length<3?'Catch three crews.':'',1)
  }
  if(f.leg>0)a('refly','Take the return line to Comb','Restart the entire flight. The drill boat takes the previous crews back.',()=>{
    Object.assign(f,{height:4,burn:2,leg:0,caught:[]});if(i!==1)c.move(gate[1]);c.log('You haul in the return line and run the boat back under the outstretched hands. Petrel’s mother hands you a fresh burner.')
  },'',1)
  if(i!==1||f.leg===5)return
  for(const [id,label,n] of [['heat','Fire the burner',2],['float','Float',0],['vent','Vent air',-1]]){
    const h=f.height+lifts[f.leg]+n,hit=h===goals[f.leg]
    a(id,label+' · height '+h,(hit?'Catch ':'Miss ')+party[f.leg]+'. '+(n===2?'Uses 1 fuel.':'No fuel.'),()=>{
      const j=f.leg++
      f.height=h;if(n===2)f.burn--
      if(hit)f.caught.push(j)
      if(f.leg===5)c.move(gate[2])
      c.log((hit?['A fine dust of black sawdust falls on the deck.','They come aboard with nails ready in their mouths.','Two white coats and a little boy with a splinted leg.','They spread out on the rail to dry. Every one of them has saved an armful of silk.','In a single bound, the whole free press of the Kite arrives.'][j]:'The '+party[j]+' bend down to wait for the next boat.')+' '+report(f))
    },n===2&&!f.burn?'Out of fuel.':h<1||h>7?'Leave the wind lane.':'',1)
  }
}

const women=['Talla','Jun','Or']
const lines=[
  'Talla lays three stones in your palm. “I have had eight years of dancing. I married the tide before I married Dal. I have had enough of both.”',
  'Jun winds a glass bead round a bone bobbin. “Dal was my sister’s. I was the one with the dower of salt. Our third sister married the tide.”',
  'Or is halfway out of her bridal gown. “The tide is the only husband who comes and goes at regular hours. You should present him with the glass. No bride of his ever wore salt.”'
]
function well(f){
  return paragraphs(['When a woman of the Well dies without naming an heir, every sister has a share in her funeral and must answer in her name. Three voices in the water all say “I was Dal’s wife.” The dance ends when you name the right wife and return her dower.',
    'Dal · “I married the youngest. Talla was the eldest. Our gift was neither glass nor salt. Jun kept her own name. The tide had the first wedding.”',
    f.heardWell.map(j=>lines[j]).join('\n'),
    dot(['Bride '+(women[f.bride]||'unsettled'),'Dower '+(['stone','glass','salt'][f.garland]||'unsettled')])])
}
function lake(c,add,i){
  const f=c.f,a=choose(add,'Funeral games')
  if(!f.marriage){
    if(i===3)a('dance','Dance with Dal','Take a turn at the eight-year funeral. Seek three witnesses in Shoe.',()=>{
      f.marriage=true;c.log('The widower’s left shoe comes away in your hand. He has been carrying on with the dance for eight years now. He asks you to go down to the lake at Shoe and find the widow in the water. “That is what they call the dead woman at a funeral here. I am her widower. It is a very exact language.”')
    },'',1)
    else a('husband','Find the source of the music','Take the bridge to Banner.',()=>c.log('The drum is an empty shoe. They keep the other on Dal’s foot, at Banner.'))
    return
  }
  if(i===3){a('lake','Dive for the witnesses','Go to Shoe.',()=>{c.move(gate[4]);c.log('With a last hop Dal hands you the drum. On its ring the three faces in the water look up.')},'',1);return}
  const vow=choose(add,'Name the bride')
  for(const j of seats){
    if(!f.heardWell.includes(j))a('sister'+j,'Hear '+women[j],'Record a deposition.',()=>{f.heardWell.push(j);c.log(lines[j])})
    if(f.bride!==j)vow('bride'+j,'Name '+women[j],'Choose the woman who married Dal.',()=>{f.bride=j;c.log('Dal turns on his heel at the sound of the name.')})
    if(f.garland!==j)a('dowry'+j,'Offer '+['stone','glass','salt'][j],'Choose her dower.',()=>{f.garland=j;c.log('For a moment the figures are lost in the ripples.')})
  }
  vow('wedding','Pronounce the match','The true bride releases Dal from the dance. A wrong match can be tried again.',()=>{
    if(f.bride!==2||f.garland!==0){c.log('The water closes over your offering. “Youngest, I said,” comes Dal’s tired voice over the hill. “The tide got the glass, Jun the salt.”');return}
    c.give('truceDance')
    release(c,2,'bride','“Or,” you say to the youngest, and give her back the stone from under the heel of his shoe. Talla and Jun fall silent. The woman left in the water watches Dal dance one last turn. She is very proud of him. She gets up to go before he can see her cry.')
  },f.bride<0||f.garland<0?'Choose both bride and dower.':'',1)
  if(f.heardWell.length===3)vow('divide','Share the inheritance instead','End the games by giving one third to each sister. Receive three gems in trust instead of Dal’s dance shoes.',()=>{
    c.give('gem',3)
    release(c,2,'sisters','You divide the estate into three equal parts. The women start by arguing over what to do with a third of a spinning wheel. By the time they get to the house, they have decided to live together. For the first time since his wedding Dal sleeps in a chair.')
  },'',2)
}
export function local(c,add,i){
  const f=c.f,k=home[i]
  if(!f.favour[k])[bridge,yard,lake][k](c,add,i)
}
export function localScene(f,i){
  const k=home[i]
  if(f.favour[k])return town[i]+' holds a charter. '+(f.signed?'Flag · '+flag[f.d.map[i]]+'.':'May petition for a free flag at the White Picket.')
  if(k===0&&f.riders&&i===5)return draft(f)
  if(k===1&&f.ferry&&(i===1&&f.leg<5||i===2&&f.leg===5))return balloon(f)
  if(k===2&&f.marriage&&i===4)return well(f)
  return [f.riders,f.ferry,f.marriage][k]?'Continue at '+[town[5],f.leg===5?town[2]:town[1],town[4]][k]+'.':'Meet '+envoy[k]+' at '+town[port[k]]+'.'
}
